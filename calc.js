'use strict';

// Saudi Post (SPL) domestic parcel actual vs volumetric weight (L*W*H/5000)
// and 15% ZATCA VAT rate estimator. All monetary amounts are in integer halalas (1 SAR = 100 halalas).

const LAW_META = Object.freeze({
  region: 'SA',
  taxYear: '2025-2026',
  effectiveFrom: '2024-01-01',
  reviewDue: '2027-01-01',
  authority: 'Saudi Post (SPL) & ZATCA (15% VAT)',
  officialUrl: 'https://splonline.com.sa/en/price-calculator/'
});

const VOLUMETRIC_DIVISOR = 5000;
const VAT_RATE_PCT = 15;
const SPL_MAX_DIM_SUM_CM = 300;
const SPL_MAX_SIDE_CM = 150;
const SPL_LIMITS_KG = Object.freeze({
  economy: 50,
  express: 30
});

// Indicative Saudi Post (SPL) domestic tariff tiers in integer halalas (excl. 15% VAT).
const RATE_TABLE = Object.freeze({
  economy: Object.freeze({
    sameCity: Object.freeze({ baseKg: 5, baseExclHalalas: 2500, extraPerKgHalalas: 200 }),
    interCity: Object.freeze({ baseKg: 5, baseExclHalalas: 3500, extraPerKgHalalas: 300 })
  }),
  express: Object.freeze({
    sameCity: Object.freeze({ baseKg: 5, baseExclHalalas: 3500, extraPerKgHalalas: 300 }),
    interCity: Object.freeze({ baseKg: 5, baseExclHalalas: 4500, extraPerKgHalalas: 450 })
  })
});

const BOX_PRESETS = Object.freeze({
  small: Object.freeze({ lengthCm: 25, widthCm: 20, heightCm: 10, actualKg: 0.8 }),
  shoebox: Object.freeze({ lengthCm: 34, widthCm: 22, heightCm: 13, actualKg: 1.2 }),
  medium: Object.freeze({ lengthCm: 45, widthCm: 35, heightCm: 25, actualKg: 2.5 }),
  large: Object.freeze({ lengthCm: 50, widthCm: 40, heightCm: 30, actualKg: 4.0 })
});

function parseIsoUtcDate(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return null;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewExpired(today = new Date(), meta = LAW_META) {
  const dueUtc = parseIsoUtcDate(meta?.reviewDue);
  if (dueUtc === null) return false;
  const d = today instanceof Date ? today : new Date(today);
  if (Number.isNaN(d.getTime())) return false;
  const todayUtc = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return todayUtc >= dueUtc;
}

function clampDimensionCm(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(300, Math.max(0, Math.round(n * 10) / 10));
}

function clampWeightKg(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(100, Math.max(0, Math.round(n * 100) / 100));
}

function clampSar(val, fallback = 0) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(10000, Math.max(0, Math.round(n * 100) / 100));
}

function normalizeConfig(input = {}) {
  const lengthCm = clampDimensionCm(input.lengthCm, 45);
  const widthCm = clampDimensionCm(input.widthCm, 35);
  const heightCm = clampDimensionCm(input.heightCm, 25);
  const actualKg = clampWeightKg(input.actualKg, 2.5);
  const service = input.service === 'economy' ? 'economy' : 'express';
  const zone = input.zone === 'sameCity' ? 'sameCity' : 'interCity';
  const useCustomRate = Boolean(input.useCustomRate);
  const customBaseSar = clampSar(input.customBaseSar, 45);
  const customExtraSar = clampSar(input.customExtraSar, 4.5);
  return {
    lengthCm,
    widthCm,
    heightCm,
    actualKg,
    service,
    zone,
    useCustomRate,
    customBaseSar,
    customExtraSar
  };
}

function calcTierFeeHalalas(billedKg, tierRates) {
  if (billedKg <= 0) {
    return { exclHalalas: 0, vatHalalas: 0, inclHalalas: 0 };
  }
  const extraKg = Math.max(0, billedKg - tierRates.baseKg);
  const exclHalalas = tierRates.baseExclHalalas + extraKg * tierRates.extraPerKgHalalas;
  const vatHalalas = Math.round((exclHalalas * VAT_RATE_PCT) / 100);
  const inclHalalas = exclHalalas + vatHalalas;
  return { exclHalalas, vatHalalas, inclHalalas };
}

function calculateParcel(input = {}) {
  const cfg = normalizeConfig(input);
  const volumeCm3 = Math.round(cfg.lengthCm * cfg.widthCm * cfg.heightCm);
  // L * W * H / 5000 kg === L * W * H / 5 grams
  const volumetricGrams = Math.round(volumeCm3 / 5);
  const actualGrams = Math.round(cfg.actualKg * 1000);
  const chargeableGrams = Math.max(actualGrams, volumetricGrams);

  const volumetricKg = volumetricGrams / 1000;
  const actualKg = actualGrams / 1000;
  const chargeableKg = chargeableGrams / 1000;

  const billedKg = chargeableGrams === 0 ? 0 : Math.floor((chargeableGrams + 999) / 1000);
  const actualBilledKg = actualGrams === 0 ? 0 : Math.floor((actualGrams + 999) / 1000);

  let basis = 'equal';
  if (volumetricGrams > actualGrams) basis = 'volumetric';
  else if (actualGrams > volumetricGrams) basis = 'actual';

  const tierRates = cfg.useCustomRate
    ? {
        baseKg: 5,
        baseExclHalalas: Math.round(cfg.customBaseSar * 100),
        extraPerKgHalalas: Math.round(cfg.customExtraSar * 100)
      }
    : RATE_TABLE[cfg.service][cfg.zone];

  const fee = calcTierFeeHalalas(billedKg, tierRates);
  const actualFee = calcTierFeeHalalas(actualBilledKg, tierRates);
  const volDeltaKg = Math.max(0, volumetricGrams - actualGrams) / 1000;
  const volExtraExclHalalas = Math.max(0, fee.exclHalalas - actualFee.exclHalalas);
  const volExtraInclHalalas = Math.max(0, fee.inclHalalas - actualFee.inclHalalas);

  const dimSumCm = Math.round((cfg.lengthCm + cfg.widthCm + cfg.heightCm) * 10) / 10;
  const maxSideCm = Math.max(cfg.lengthCm, cfg.widthCm, cfg.heightCm);
  const maxWeightKg = SPL_LIMITS_KG[cfg.service];
  const exceedsDimSum = dimSumCm > SPL_MAX_DIM_SUM_CM;
  const exceedsSide = maxSideCm > SPL_MAX_SIDE_CM;
  const exceedsWeight = chargeableGrams > maxWeightKg * 1000;

  return {
    config: cfg,
    tierRates,
    volumeCm3,
    actualGrams,
    volumetricGrams,
    chargeableGrams,
    actualKg,
    volumetricKg,
    chargeableKg,
    billedKg,
    actualBilledKg,
    basis,
    volDeltaKg,
    exclHalalas: fee.exclHalalas,
    vatHalalas: fee.vatHalalas,
    inclHalalas: fee.inclHalalas,
    volExtraExclHalalas,
    volExtraInclHalalas,
    dimSumCm,
    maxSideCm,
    maxWeightKg,
    exceedsDimSum,
    exceedsSide,
    exceedsWeight,
    hasLimitWarning: exceedsDimSum || exceedsSide || exceedsWeight
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    VOLUMETRIC_DIVISOR,
    VAT_RATE_PCT,
    SPL_MAX_DIM_SUM_CM,
    SPL_MAX_SIDE_CM,
    SPL_LIMITS_KG,
    RATE_TABLE,
    BOX_PRESETS,
    parseIsoUtcDate,
    isLawReviewExpired,
    clampDimensionCm,
    clampWeightKg,
    clampSar,
    normalizeConfig,
    calcTierFeeHalalas,
    calculateParcel
  };
}

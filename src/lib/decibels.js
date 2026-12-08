/** Default bottom of a meter's range, in dBFS. */
export const DEFAULT_MIN_DB = -60;
/** Default top of a meter's range, in dBFS. */
export const DEFAULT_MAX_DB = 0;
/** Digital silence. */
export const SILENCE_DB = Number.NEGATIVE_INFINITY;

const AMPLITUDE_DB_FACTOR = 20;
const MINUS_SIGN = "−";
const INFINITY_SIGN = "∞";

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** Decibels to linear gain. `-Infinity` gives 0. */
export const dbToGain = db => {
  if (db === SILENCE_DB) {
    return 0;
  }
  return 10 ** (db / AMPLITUDE_DB_FACTOR);
};

/** Linear gain to decibels. 0 (or less) gives `-Infinity`. */
export const gainToDb = gain => {
  if (gain <= 0) {
    return SILENCE_DB;
  }
  return AMPLITUDE_DB_FACTOR * Math.log10(gain);
};

/** dBFS to a 0..1 level, linear in dB over `minDb..maxDb`, clamped. */
export const dbToLevel = (db, minDb = DEFAULT_MIN_DB, maxDb = DEFAULT_MAX_DB) => {
  if (!(db > minDb)) {
    return 0;
  }
  return clamp((db - minDb) / (maxDb - minDb), 0, 1);
};

/** A 0..1 level back to dBFS over `minDb..maxDb`. The inverse of `dbToLevel`. */
export const levelToDb = (level, minDb = DEFAULT_MIN_DB, maxDb = DEFAULT_MAX_DB) => minDb + clamp(level, 0, 1) * (maxDb - minDb);

/**
 * Clamps a dB value to a range. With `allowSilence`, `-Infinity` passes
 * through instead of becoming `minDb`.
 */
export const clampDb = (db, minDb, maxDb, options = {}) => {
  if (db === SILENCE_DB && options.allowSilence) {
    return SILENCE_DB;
  }
  if (Number.isNaN(db)) {
    return minDb;
  }
  return clamp(db, minDb, maxDb);
};

/** Formats decibels for display: "−12.3 dB", "+3.0 dB", "−∞ dB". */
export const formatDb = (db, options = {}) => {
  const {
    decimals = 1,
    unit = true,
    sign = "auto",
    floorDb = SILENCE_DB,
  } = options;
  const suffix = unit ? " dB" : "";

  // No reading yet. Two hyphens rather than a dash: hosts such as Videorc ban
  // the em dash from user-facing copy.
  if (Number.isNaN(db)) {
    return `--${suffix}`;
  }
  if (db === SILENCE_DB || db <= floorDb) {
    const prefix = sign === "never" ? "" : MINUS_SIGN;
    return `${prefix}${INFINITY_SIGN}${suffix}`;
  }

  const rounded = Number(db.toFixed(decimals));
  const magnitude = Math.abs(rounded).toFixed(decimals);

  if (rounded === 0 || sign === "never") {
    return `${magnitude}${suffix}`;
  }
  if (rounded < 0) {
    return `${MINUS_SIGN}${magnitude}${suffix}`;
  }
  const plus = sign === "auto" ? "+" : "";
  return `${plus}${magnitude}${suffix}`;
};

/** Sample peak of a block of samples, in dBFS. */
export const peakDb = samples => {
  let peak = 0;
  for (const sample of samples) {
    const magnitude = Math.abs(sample);
    if (magnitude > peak) {
      peak = magnitude;
    }
  }
  return gainToDb(peak);
};

/** RMS level of a block of samples, in dBFS. */
export const rmsDb = samples => {
  let sumOfSquares = 0;
  let count = 0;
  for (const sample of samples) {
    sumOfSquares += sample * sample;
    count += 1;
  }
  if (count === 0) {
    return SILENCE_DB;
  }
  return gainToDb(Math.sqrt(sumOfSquares / count));
};

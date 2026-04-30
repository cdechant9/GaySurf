// Minimum angular difference between two directions (0–180°)
function angleDiff(a, b) {
  const diff = Math.abs((a - b + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

// Circular mean of an array of angles in degrees
export function circularMean(angles) {
  const sinSum = angles.reduce((s, a) => s + Math.sin((a * Math.PI) / 180), 0);
  const cosSum = angles.reduce((s, a) => s + Math.cos((a * Math.PI) / 180), 0);
  return ((Math.atan2(sinSum, cosSum) * 180) / Math.PI + 360) % 360;
}

function heightScore(h, idealMin, idealMax, maxRideable) {
  if (h < 0.1) return 0;
  if (h < idealMin) return (h / idealMin) * 0.65;
  if (h <= idealMax) return 1.0;
  if (h <= maxRideable) return 1.0 - ((h - idealMax) / (maxRideable - idealMax)) * 0.55;
  return Math.max(0, 0.45 - ((h - maxRideable) / maxRideable) * 0.45);
}

function periodScore(period, idealMin) {
  if (period < 4) return 0;
  if (period < idealMin) return 0.25 + ((period - 4) / (idealMin - 4)) * 0.45;
  return Math.min(1.0, 0.7 + ((period - idealMin) / 10) * 0.3);
}

function swellDirScore(swellDir, idealDir, tolerance) {
  const diff = angleDiff(swellDir, idealDir);
  if (diff <= tolerance * 0.4) return 1.0;
  if (diff <= tolerance) return 1.0 - ((diff - tolerance * 0.4) / (tolerance * 0.6)) * 0.45;
  if (diff <= tolerance * 1.8) return 0.55 - ((diff - tolerance) / (tolerance * 0.8)) * 0.35;
  return 0.1;
}

function windScore(windDir, windSpeed, offshoreDir, tolerance) {
  if (windSpeed < 8) return 0.85 + (1 - windSpeed / 8) * 0.15; // calm = great
  const diff = angleDiff(windDir, offshoreDir);
  if (diff <= tolerance * 0.5) {
    // Offshore — very strong offshore can be too blown-out
    const gustPenalty = windSpeed > 40 ? 0.3 : windSpeed > 25 ? 0.1 : 0;
    return Math.max(0.3, 1.0 - gustPenalty);
  }
  if (diff <= tolerance) return 0.75;
  if (diff <= 100) return Math.max(0.2, 0.55 - ((diff - tolerance) / (100 - tolerance)) * 0.35);
  // Onshore — speed kills it
  return Math.max(0, 0.2 - (windSpeed / 60) * 0.2);
}

export function scoreBreak(breakData, conditions, boardType) {
  const { waveHeight, wavePeriod, swellDir, windSpeed, windDirection } = conditions;

  const hScore = heightScore(waveHeight, breakData.idealHeightMin, breakData.idealHeightMax, breakData.maxRideable);
  const pScore = periodScore(wavePeriod, breakData.idealPeriodMin);
  const dScore = swellDirScore(swellDir, breakData.idealSwellDir, breakData.swellDirTolerance);
  const wScore = windScore(windDirection, windSpeed, breakData.offshoreWindDir, breakData.windDirTolerance);

  const conditionsScore = hScore * 0.35 + pScore * 0.25 + dScore * 0.20 + wScore * 0.20;

  const base = boardType === 'longboard' ? breakData.longboardBase : breakData.shortboardBase;
  const boardPref = base / 10;

  const total = (conditionsScore * 0.65 + boardPref * 0.35) * 10;
  return {
    total: Math.min(10, Math.round(total * 10) / 10),
    conditionsScore: Math.round(conditionsScore * 100),
    breakdown: { hScore, pScore, dScore, wScore },
  };
}

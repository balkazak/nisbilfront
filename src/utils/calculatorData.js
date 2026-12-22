export const NZM_MAX_TOTAL = 1500;
export const BIL_MAX_SCORE = 240;

export const nzmFields = [
  { id: "mathematics", max: 400 },
  { id: "numericalCharacteristics", max: 300 },
  { id: "naturalScience", max: 200 },
  { id: "kazakh", max: 200 },
  { id: "russian", max: 200 },
  { id: "english", max: 200 },
];

export const nzmSchools = [
  { name: "НЗМ Астана", totalMin: 1297 },
  { name: "НЗМ Астана-Нұра", totalMin: 1281 },
  { name: "НЗМ Алматы-Наурызбай", totalMin: 1271 },
  { name: "НЗМ Алматы-Медеу", totalMin: 1255 },
  { name: "НЗМ Шымкент-Қаратау", totalMin: 1144 },
  { name: "НЗМ Түркістан", totalMin: 1120 },
  { name: "НЗМ Ақтау", totalMin: 1110 },
  { name: "НЗМ Ақтөбе", totalMin: 1104 },
  { name: "НЗМ Тараз", totalMin: 1103 },
  { name: "НЗМ Талдықорған", totalMin: 1091 },
  { name: "НЗМ Атырау", totalMin: 1087 },
  { name: "НЗМ Қарағанды", totalMin: 1077 },
  { name: "НЗМ Шымкент-Абай", totalMin: 1070 },
  { name: "НЗМ Көкшетау", totalMin: 1049 },
  { name: "НЗМ Қызылорда", totalMin: 1036 },
  { name: "НЗМ Орал", totalMin: 1036 },
  { name: "НЗМ Өскемен", totalMin: 999 },
  { name: "НЗМ Павлодар", totalMin: 990 },
  { name: "НЗМ Семей", totalMin: 942 },
  { name: "НЗМ Қостанай", totalMin: 900 },
  { name: "НЗМ Петропавл", totalMin: 889 },
];

export const bilSchools = [
  { name: "Астана ерлер БИЛ", totalMin: 225, totalMax: 235 },
  { name: "Алматы ерлер БИЛ", totalMin: 220, totalMax: 235 },
  { name: "Алматы қыздар БИЛ", totalMin: 215, totalMax: 235 },
  { name: "Шымкент ерлер БИЛ", totalMin: 208, totalMax: 235 },
  { name: "Есік ерлер БИЛ", totalMin: 207, totalMax: 230 },
  { name: "Астана қыздар БИЛ", totalMin: 202, totalMax: 230 },
  { name: "Атырау ерлер БИЛ", totalMin: 202, totalMax: 226 },
  { name: "Ақтөбе ерлер БИЛ", totalMin: 200, totalMax: 225 },
  { name: "Түркістан ерлер БИЛ", totalMin: 200, totalMax: 235 },
  { name: "Қызылорда физмат БИЛ", totalMin: 198, totalMax: 228 },
  { name: "Талдықорған ерлер БИЛ", totalMin: 197, totalMax: 225 },
  { name: "Шымкент қыздар БИЛ", totalMin: 196, totalMax: 205 },
  { name: "Қарағанды ерлер БИЛ", totalMin: 194, totalMax: 231 },
  { name: "Қызылорда ерлер БИЛ", totalMin: 190, totalMax: 221 },
  { name: "Тараз қыздар БИЛ", totalMin: 185, totalMax: 220 },
  { name: "Түркістан қыздар БИЛ", totalMin: 182, totalMax: 220 },
  { name: "Атырау қыздар БИЛ", totalMin: 179, totalMax: 226 },
  { name: "Ақтау ерлер БИЛ", totalMin: 176, totalMax: 235 },
  { name: "Өскемен ерлер БИЛ", totalMin: 173, totalMax: 223 },
  { name: "Павлодар ерлер БИЛ", totalMin: 172, totalMax: 224 },
  { name: "Тараз ерлер БИЛ", totalMin: 171, totalMax: 225 },
  { name: "Қостанай ерлер БИЛ", totalMin: 170, totalMax: 223 },
  { name: "Орал ерлер БИЛ", totalMin: 169, totalMax: 240 },
  { name: "Петропавл БИЛ", totalMin: 168, totalMax: 221 },
  { name: "Арыс ерлер БИЛ", totalMin: 167, totalMax: 213 },
  { name: "Щучинск БИЛ", totalMin: 166, totalMax: 225 },
  { name: "Екібастұз ерлер БИЛ", totalMin: 164, totalMax: 219 },
  { name: "Қарағанды қыздар БИЛ", totalMin: 160, totalMax: 215 },
  { name: "Павлодар қыздар БИЛ", totalMin: 160, totalMax: 220 },
  { name: "Қызылорда қыздар БИЛ", totalMin: 158, totalMax: 217 },
  { name: "Көкшетау қыздар БИЛ", totalMin: 157, totalMax: 208 },
  { name: "Жезқазған ерлер БИЛ", totalMin: 154, totalMax: 218 },
  { name: "Семей ерлер БИЛ", totalMin: 147, totalMax: 215 },
  { name: "Жаңаөзен ерлер БИЛ", totalMin: 145, totalMax: 221 },
  { name: "Көкшетау ерлер БИЛ", totalMin: 110, totalMax: 200 },
];

/**
 * Smooth probability curve for NIS (max 1500).
 * Produces realistic intermediate percentages instead of only 0% / 100%:
 * - score >= min + 80  -> 100%
 * - score == min       -> 65%
 * - score == min - 150 -> ~35%
 * - score == min - 300 -> ~15%
 * - score <= 0         -> 0%
 */
export function getNzmPercentage(score, min) {
  if (!Number.isFinite(score) || score <= 0) return 0;
  const diff = score - min;
  if (diff >= 80) return 100;
  if (diff >= 0) {
    // 65% at diff=0 up to 100% at diff=80
    return Math.round(65 + (diff / 80) * 35);
  }
  if (diff >= -300) {
    // 15% at diff=-300 up to 65% at diff=0
    return Math.round(15 + ((diff + 300) / 300) * 50);
  }
  // Below min - 300: proportional 0% to 15%
  const baseFloor = Math.max(1, min - 300);
  return Math.max(0, Math.min(14, Math.round((score / baseFloor) * 14)));
}

/**
 * Smooth probability curve for BIL (max 240).
 */
export function getBilPercentage(score, min) {
  if (!Number.isFinite(score) || score <= 0) return 0;
  const diff = score - min;
  if (diff >= 20) return 100;
  if (diff >= 0) {
    return Math.round(65 + (diff / 20) * 35);
  }
  if (diff >= -45) {
    return Math.round(15 + ((diff + 45) / 45) * 50);
  }
  const baseFloor = Math.max(1, min - 45);
  return Math.max(0, Math.min(14, Math.round((score / baseFloor) * 14)));
}

export function validateNzmValues(values) {
  const errors = {};
  let allFilled = true;
  for (const field of nzmFields) {
    const val = values[field.id];
    if (val === null || val === undefined || val === "") {
      allFilled = false;
      continue;
    }
    const num = Number(val);
    if (Number.isNaN(num) || num < 0 || num > field.max) {
      errors[field.id] = { max: field.max };
    }
  }
  return {
    errors,
    allFilled,
    isValid: allFilled && Object.keys(errors).length === 0,
  };
}

export function validateBilScore(val) {
  if (val === null || val === undefined || val === "") {
    return { filled: false, isValid: false, error: false };
  }
  const num = Number(val);
  if (Number.isNaN(num) || num < 0 || num > BIL_MAX_SCORE) {
    return { filled: true, isValid: false, error: true };
  }
  return { filled: true, isValid: true, error: false };
}

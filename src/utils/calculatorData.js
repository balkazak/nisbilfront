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
  { name: "Almaty FM", totalMin: 1261 },
  { name: "Almaty XB", totalMin: 1207 },
  { name: "Aqtau XB", totalMin: 1094 },
  { name: "Aqtobe FM", totalMin: 1113 },
  { name: "Astana IB", totalMin: 1270 },
  { name: "Astana FM", totalMin: 1255 },
  { name: "Atyrau FM", totalMin: 1084 },
  { name: "Karagandy XB", totalMin: 1013 },
  { name: "Kokwetau FM", totalMin: 1027 },
  { name: "Kostanay FM", totalMin: 936 },
  { name: "Kyzylorda FM", totalMin: 1016 },
  { name: "Oral FM", totalMin: 1040 },
  { name: "Oskemen FM", totalMin: 970 },
  { name: "Pavlodar FM", totalMin: 1022 },
  { name: "Petropavl FM", totalMin: 894 },
  { name: "Semei FM", totalMin: 903 },
  { name: "Shymkent FM", totalMin: 1126 },
  { name: "Shymkent XB", totalMin: 1091 },
  { name: "Taldyqorgan", totalMin: 1065 },
  { name: "Taraz", totalMin: 1048 },
  { name: "Turkistan", totalMin: 1080 },
];

export const bilSchools = [
  { name: "Астана ұлдар БИЛ", totalMin: 206 },
  { name: "Алматы ерлер БИЛ", totalMin: 196 },
  { name: "Астана қыздар БИЛ", totalMin: 171 },
  { name: "Шымкент ерлер БИЛ", totalMin: 170 },
  { name: "Ақтөбе ерлер БИЛ", totalMin: 169 },
  { name: "Құлсары ерлер БИЛ", totalMin: 167 },
  { name: "Түркістан ерлер БИЛ", totalMin: 161 },
  { name: "Атырау ерлер БИЛ", totalMin: 161 },
  { name: "Есік ерлер БИЛ", totalMin: 158 },
  { name: "Тараз қыздар БИЛ", totalMin: 154 },
  { name: "Шымкент қыздар БИЛ", totalMin: 154 },
  { name: "Талдықорған ерлер БИЛ", totalMin: 148 },
  { name: "Тараз ерлер БИЛ", totalMin: 146 },
  { name: "Көкшетау ерлер БИЛ", totalMin: 145 },
  { name: "Ақтау ерлер БИЛ", totalMin: 143 },
  { name: "Қызылорда ерлер БИЛ", totalMin: 143 },
  { name: "Атырау қыздар БИЛ", totalMin: 142 },
  { name: "Қарағанды ерлер БИЛ", totalMin: 139 },
  { name: "Түркістан қыздар БИЛ", totalMin: 135 },
  { name: "Орал ерлер БИЛ", totalMin: 133 },
  { name: "Өскемен ерлер БИЛ", totalMin: 130 },
  { name: "Қостанай ерлер БИЛ (RUS)", totalMin: 129 },
  { name: "Қарағанды қыздар БИЛ", totalMin: 125 },
  { name: "Павлодар ерлер БИЛ", totalMin: 125 },
  { name: "Қызылорда қыздар БИЛ", totalMin: 123 },
  { name: "Павлодар қыздар БИЛ", totalMin: 110 },
  { name: "Жаңаөзен ерлер БИЛ", totalMin: 110 },
  { name: "Көкшетау қыздар БИЛ", totalMin: 105 },
  { name: "Семей ерлер БИЛ", totalMin: 100 },
  { name: "Қызылорда БИЛ физмат", totalMin: 96 },
  { name: "Қостанай ерлер БИЛ (KAZ)", totalMin: 96 },
  { name: "Жезқазған ерлер БИЛ", totalMin: 91 },
  { name: "Петропавл БИЛ", totalMin: 91 },
  { name: "Екібастұз БИЛ", totalMin: 91 },
  { name: "Щучинск IT БИЛ", totalMin: 90 },
  { name: "Арыс ерлер БИЛ", totalMin: 73 },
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

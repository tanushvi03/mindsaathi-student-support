// Makes typed text comparable: lower case, no apostrophes ("don't" and "dont"
// match), Hindi spelling variants folded, and punctuation turned into " | ".
export function normalize(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f\u093c]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`']/g, '')
    .replace(/\u0901/g, '\u0902')
    .replace(/[-_]/g, ' ')
    .replace(/[^\p{L}\p{M}\p{N}\s]+/gu, ' | ')
    .replace(/\s+/g, ' ')
    .trim()
}

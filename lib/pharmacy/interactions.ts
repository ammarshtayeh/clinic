/** Simple interaction rules by tag — demo clinical safety net */

const CONFLICTS: [string, string, string][] = [
  ["warfarin", "nsaid", "تفاعل خطر: وارفارين + مضاد التهاب غير ستيرويدي — خطر نزيف"],
  ["warfarin", "aspirin", "تفاعل خطر: وارفارين + أسبرين — خطر نزيف"],
  ["antibiotic", "antacid", "تحذير: مضاد حيوي + مضاد حموضة قد يقلل الامتصاص"],
  ["metformin", "contrast", "تحذير: ميتفورمين مع مواد تباين — خطر الحماض"],
  ["ssri", "tramadol", "تفاعل: SSRI + ترامادول — خطر متلازمة السيروتونين"],
  ["acei", "potassium", "تحذير: مثبط ACE + بوتاسيوم — فرط بوتاسيوم"],
];

export function interactionWarnings(tagsA: string[], tagsB: string[]): string[] {
  const out: string[] = [];
  const a = new Set(tagsA.map((t) => t.toLowerCase()));
  const b = new Set(tagsB.map((t) => t.toLowerCase()));
  for (const [x, y, msg] of CONFLICTS) {
    if ((a.has(x) && b.has(y)) || (a.has(y) && b.has(x))) out.push(msg);
  }
  return out;
}

/** Check cart lines against each other + patient allergy keywords */
export function checkDispenseSafety(
  cartTags: string[][],
  patientAllergies: string[],
  drugNames: string[],
): string[] {
  const warnings: string[] = [];
  for (let i = 0; i < cartTags.length; i++) {
    for (let j = i + 1; j < cartTags.length; j++) {
      warnings.push(...interactionWarnings(cartTags[i], cartTags[j]));
    }
  }
  const allergyLower = patientAllergies.map((a) => a.toLowerCase());
  for (const name of drugNames) {
    const n = name.toLowerCase();
    for (const a of allergyLower) {
      if (a && (n.includes(a) || a.includes("بنسلين") && n.includes("cillin"))) {
        warnings.push(`حساسية مسجّلة: ${a} ↔ ${name}`);
      }
    }
  }
  return [...new Set(warnings)];
}

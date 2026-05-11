/**
 * Recommended test panels by health goal, grounded in clinical guidelines:
 *  - USPSTF Preventive Care Recommendations 2024
 *  - AHA/ACC 2018 CVD Prevention Guidelines
 *  - ADA Standards of Care 2024
 *  - Endocrine Society Guidelines 2018
 *  - Fontana L & Partridge L, Cell 2015 (longevity biomarkers)
 *  - Attia P, Outlive 2023 (practitioner longevity framework)
 */

export const HEALTH_GOALS = [
  {
    id: 'longevity',
    name: 'Longevity & Anti-Aging',
    icon: '🧬',
    description: 'Optimise biomarkers associated with healthspan and reduced all-cause mortality',
    source: 'Fontana L & Partridge L, Cell 2015;161:106; López-Otín C et al., Cell 2023;186:243',
    recommended: [
      'total_cholesterol', 'ldl', 'hdl', 'triglycerides', 'apob', 'lpa',
      'glucose', 'hba1c', 'fasting_insulin',
      'tsh', 'free_t3', 'free_t4',
      'wbc', 'hemoglobin', 'hematocrit', 'platelets',
      'alt', 'ast', 'albumin',
      'egfr', 'creatinine',
      'hscrp', 'homocysteine',
      'vitamin_d', 'b12', 'ferritin',
      'testosterone_total', 'dhea_s', 'igf1', 'cortisol_am',
      'uric_acid',
    ],
    priority: ['hscrp', 'homocysteine', 'hba1c', 'fasting_insulin', 'apob', 'igf1', 'dhea_s'],
    notes: 'Focus on inflammatory markers, metabolic flexibility, and hormone optimisation. Retest every 6–12 months.',
  },
  {
    id: 'cardiovascular',
    name: 'Cardiovascular Health',
    icon: '❤️',
    description: 'Reduce risk of heart attack, stroke, and atherosclerotic cardiovascular disease',
    source: 'AHA/ACC 2018 Guideline on Cholesterol (Circulation 2019); ESC CVD Prevention Guidelines 2021',
    recommended: [
      'total_cholesterol', 'ldl', 'hdl', 'triglycerides', 'apob', 'lpa',
      'glucose', 'hba1c',
      'hscrp', 'homocysteine',
      'hemoglobin', 'hematocrit',
      'egfr', 'bun',
      'alt', 'ast',
    ],
    priority: ['ldl', 'apob', 'lpa', 'hdl', 'hscrp', 'hba1c', 'triglycerides'],
    notes: 'ApoB is a superior risk marker to LDL-C. Include Lp(a) at least once — it is entirely genetically determined.',
  },
  {
    id: 'metabolic',
    name: 'Metabolic Health',
    icon: '⚡',
    description: 'Improve insulin sensitivity, manage weight, and reduce risk of type 2 diabetes',
    source: 'ADA Standards of Care 2024; Grundy SM et al., Circulation 2005 (metabolic syndrome criteria)',
    recommended: [
      'glucose', 'hba1c', 'fasting_insulin',
      'total_cholesterol', 'ldl', 'hdl', 'triglycerides',
      'alt', 'ast', 'ggt',
      'uric_acid',
      'hscrp',
      'ferritin',
      'vitamin_d',
    ],
    priority: ['fasting_insulin', 'hba1c', 'glucose', 'triglycerides', 'hdl', 'alt', 'uric_acid'],
    notes: 'Triglycerides/HDL ratio is a practical insulin resistance proxy. Elevated ferritin and uric acid are underappreciated metabolic markers.',
  },
  {
    id: 'hormonal',
    name: 'Hormonal Balance',
    icon: '⚖️',
    description: 'Optimise sex hormones, adrenal function, and thyroid health',
    source: 'Endocrine Society Clinical Practice Guidelines 2018 (J Clin Endocrinol Metab); ATA 2014',
    recommended: [
      'testosterone_total', 'free_testosterone', 'estradiol', 'dhea_s', 'shbg', 'cortisol_am',
      'tsh', 'free_t4', 'free_t3',
      'igf1',
      'fasting_insulin', 'glucose',
      'vitamin_d', 'magnesium',
      'hscrp',
    ],
    priority: ['tsh', 'free_t3', 'testosterone_total', 'estradiol', 'dhea_s', 'cortisol_am', 'shbg'],
    notes: 'Symptoms of hormonal imbalance often appear before labs go out of range. Trend over time matters more than single readings.',
  },
  {
    id: 'athletic',
    name: 'Athletic Performance',
    icon: '🏃',
    description: 'Optimise recovery, oxygen delivery, and anabolic hormones for peak performance',
    source: 'Walsh NP et al., Br J Sports Med 2011;45:987; Moran DS et al., J Appl Physiol 2018',
    recommended: [
      'wbc', 'hemoglobin', 'hematocrit', 'platelets', 'mcv',
      'iron', 'ferritin',
      'testosterone_total', 'free_testosterone', 'cortisol_am',
      'tsh', 'free_t4',
      'vitamin_d', 'b12', 'magnesium',
      'glucose', 'hba1c',
      'creatinine', 'bun',
      'alt', 'ast',
      'hscrp',
    ],
    priority: ['hemoglobin', 'ferritin', 'vitamin_d', 'testosterone_total', 'cortisol_am', 'magnesium'],
    notes: 'AST may be elevated post-exercise (muscle source). Collect samples rested. Monitor ferritin closely — sub-optimal stores impair VO₂max before frank anemia develops.',
  },
  {
    id: 'general',
    name: 'General Wellness',
    icon: '🌿',
    description: 'Standard preventive health screening for overall wellbeing',
    source: 'USPSTF Preventive Services Recommendations 2024; NHS Health Check Programme',
    recommended: [
      'total_cholesterol', 'ldl', 'hdl', 'triglycerides',
      'glucose', 'hba1c',
      'tsh',
      'wbc', 'hemoglobin', 'platelets',
      'alt', 'ast', 'albumin', 'bilirubin_total',
      'creatinine', 'egfr', 'bun',
      'vitamin_d', 'b12',
      'hscrp',
    ],
    priority: ['glucose', 'hba1c', 'ldl', 'hdl', 'tsh', 'vitamin_d'],
    notes: 'Minimum annual screen. USPSTF recommends lipid screening every 5 years for low-risk adults, HbA1c every 3 years for prediabetes.',
  },
  {
    id: 'fertility',
    name: 'Fertility Health',
    icon: '🌸',
    description: 'Optimise hormonal and metabolic biomarkers that support conception and a healthy pregnancy',
    source: 'ASRM Practice Committee Reports 2020–2024 (Fertil Steril); NICE Fertility Guidelines NG156 2023; Penzias A et al., Fertil Steril 2020;113:268',
    recommended: [
      // Core reproductive panel
      'amh', 'fsh', 'lh', 'progesterone', 'prolactin',
      // Estrogen and sex hormones
      'estradiol', 'testosterone_total', 'dhea_s', 'shbg',
      // Thyroid (critical — even subclinical hypothyroidism impairs conception)
      'tsh', 'free_t4', 'free_t3', 'tpo_antibodies',
      // Metabolic (PCOS, insulin resistance common fertility disruptors)
      'fasting_insulin', 'glucose', 'hba1c',
      // Micronutrients essential for conception and early pregnancy
      'vitamin_d', 'folate', 'b12', 'ferritin', 'iron', 'magnesium',
      // Inflammation and vascular
      'hscrp', 'homocysteine',
      // Stress axis
      'cortisol_am',
    ],
    priority: ['amh', 'fsh', 'progesterone', 'tsh', 'tpo_antibodies', 'vitamin_d', 'folate', 'prolactin'],
    notes: 'AMH and Day 3 FSH should be drawn on cycle Days 2–4. Progesterone is most informative on Day 21 (or 7 days post-ovulation). TPO antibodies matter even with a normal TSH — elevated levels double miscarriage risk. Vitamin D deficiency impairs implantation.',
  },
]

export function getGoal(id) {
  return HEALTH_GOALS.find(g => g.id === id)
}

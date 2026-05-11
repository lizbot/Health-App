/**
 * Evidence-based reference ranges sourced from:
 *  - AHA/ACC 2018 Cholesterol Guidelines (Grundy SM et al., Circulation 2019)
 *  - ADA Standards of Care in Diabetes 2024 (Diabetes Care 2024;47:S1-S321)
 *  - ATA Hypothyroidism Guidelines 2014 (Thyroid 2014;24:1670-1751)
 *  - Endocrine Society Clinical Practice Guidelines 2018 (J Clin Endocrinol Metab)
 *  - WHO Vitamin D Supplementation Guidelines 2022
 *  - USPSTF Preventive Services Recommendations 2024
 *  - NIH MedlinePlus normal lab value reference
 *  - Fontana L & Partridge L, Cell 2015 (longevity biomarkers)
 */

// Status constants
export const STATUS = {
  OPTIMAL: 'optimal',
  NORMAL: 'normal',
  BORDERLINE: 'borderline',
  ABNORMAL: 'abnormal',
  CRITICAL: 'critical',
  MISSING: 'missing',
}

export const STATUS_LABEL = {
  optimal: 'Optimal',
  normal: 'Normal',
  borderline: 'Borderline',
  abnormal: 'Abnormal',
  critical: 'Critical',
  missing: 'Not tested',
}

export const STATUS_COLOR = {
  optimal:    { bg: 'bg-emerald-50',  border: 'border-emerald-400', text: 'text-emerald-700', badge: 'bg-emerald-100 text-emerald-800', dot: 'bg-emerald-500' },
  normal:     { bg: 'bg-sky-50',      border: 'border-sky-400',     text: 'text-sky-700',     badge: 'bg-sky-100 text-sky-800',     dot: 'bg-sky-500' },
  borderline: { bg: 'bg-amber-50',    border: 'border-amber-400',   text: 'text-amber-700',   badge: 'bg-amber-100 text-amber-800', dot: 'bg-amber-500' },
  abnormal:   { bg: 'bg-red-50',      border: 'border-red-400',     text: 'text-red-700',     badge: 'bg-red-100 text-red-800',     dot: 'bg-red-500' },
  critical:   { bg: 'bg-red-100',     border: 'border-red-600',     text: 'text-red-800',     badge: 'bg-red-200 text-red-900',     dot: 'bg-red-700' },
  missing:    { bg: 'bg-slate-50',    border: 'border-slate-200',   text: 'text-slate-400',   badge: 'bg-slate-100 text-slate-500', dot: 'bg-slate-300' },
}

/**
 * Each marker:
 *  id             canonical identifier
 *  name           display name
 *  category       grouping
 *  unit           standard unit(s)
 *  description    brief clinical meaning
 *  source         guideline / publication citation
 *  genderSpecific true if ranges differ by sex
 *  ranges         { male?, female?, universal? }
 *    Each range object: { optimal, normal, borderline, abnormal, critical }
 *    Each threshold: { low?, high?, lowHigh? }  (lowHigh = both directions matter)
 *
 * evaluate(value, unit, gender) → STATUS
 */

export const MARKERS = [
  // ─── LIPIDS ───────────────────────────────────────────────────────────────
  {
    id: 'total_cholesterol',
    name: 'Total Cholesterol',
    category: 'Lipids',
    unit: 'mg/dL',
    description: 'Sum of all cholesterol carried in the blood. High levels increase cardiovascular risk.',
    source: 'AHA/ACC 2018 Cholesterol Guidelines (Circulation 2019;139:e1082-e1143)',
    genderSpecific: false,
    ranges: {
      universal: {
        optimal:    { high: 170 },
        normal:     { high: 199 },
        borderline: { high: 239 },
        abnormal:   { high: 299 },
        critical:   {},
      },
    },
    evaluate(v) {
      if (v < 170) return STATUS.OPTIMAL
      if (v < 200) return STATUS.NORMAL
      if (v < 240) return STATUS.BORDERLINE
      if (v < 300) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'ldl',
    name: 'LDL Cholesterol',
    category: 'Lipids',
    unit: 'mg/dL',
    description: '"Bad" cholesterol. Primary driver of atherosclerotic plaque formation.',
    source: 'AHA/ACC 2018 Cholesterol Guidelines; Stone NJ et al., JACC 2014;63:2889',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 70)  return STATUS.OPTIMAL
      if (v < 100) return STATUS.NORMAL
      if (v < 130) return STATUS.BORDERLINE
      if (v < 190) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'hdl',
    name: 'HDL Cholesterol',
    category: 'Lipids',
    unit: 'mg/dL',
    description: '"Good" cholesterol. Higher levels are cardioprotective; low HDL is an independent risk factor.',
    source: 'AHA/ACC 2018; Gordon DJ et al., NEJM 1989;321:1311',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 70) return STATUS.OPTIMAL
        if (v >= 50) return STATUS.NORMAL
        if (v >= 40) return STATUS.BORDERLINE
        return STATUS.ABNORMAL
      }
      if (v >= 60) return STATUS.OPTIMAL
      if (v >= 40) return STATUS.NORMAL
      if (v >= 35) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'triglycerides',
    name: 'Triglycerides',
    category: 'Lipids',
    unit: 'mg/dL',
    description: 'Blood fats. Elevated levels increase cardiovascular and pancreatitis risk.',
    source: 'AHA/ACC 2018; Miller M et al., Circulation 2011;123:2292',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 100) return STATUS.OPTIMAL
      if (v < 150) return STATUS.NORMAL
      if (v < 200) return STATUS.BORDERLINE
      if (v < 500) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'apob',
    name: 'ApoB',
    category: 'Lipids',
    unit: 'mg/dL',
    description: 'Apolipoprotein B — counts all atherogenic particles (LDL, VLDL, IDL, Lp(a)). Superior CVD risk predictor vs LDL-C.',
    source: 'AHA/ACC 2018; Sniderman AD et al., NEJM 2019;381:1557',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 70)  return STATUS.OPTIMAL
      if (v < 90)  return STATUS.NORMAL
      if (v < 110) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'lpa',
    name: 'Lipoprotein(a)',
    category: 'Lipids',
    unit: 'nmol/L',
    description: 'Genetically determined atherogenic lipoprotein. Elevated Lp(a) is an independent cardiovascular risk factor.',
    source: 'European Atherosclerosis Society Consensus (Eur Heart J 2022;43:3925)',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 50)  return STATUS.OPTIMAL
      if (v < 75)  return STATUS.NORMAL
      if (v < 125) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── GLUCOSE & METABOLIC ──────────────────────────────────────────────────
  {
    id: 'glucose',
    name: 'Fasting Glucose',
    category: 'Glucose & Metabolic',
    unit: 'mg/dL',
    description: 'Blood sugar level after an 8-hour fast. Primary screening test for diabetes and prediabetes.',
    source: 'ADA Standards of Care 2024 (Diabetes Care 2024;47:S89-S127)',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 70 && v <= 85)  return STATUS.OPTIMAL
      if (v >= 70 && v <= 99)  return STATUS.NORMAL
      if (v <= 125)            return STATUS.BORDERLINE
      if (v <= 199)            return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'hba1c',
    name: 'HbA1c',
    category: 'Glucose & Metabolic',
    unit: '%',
    description: 'Average blood glucose over ~3 months. Gold standard for diabetes diagnosis and monitoring.',
    source: 'ADA Standards of Care 2024 (Diabetes Care 2024;47:S89)',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 5.0) return STATUS.OPTIMAL
      if (v < 5.7) return STATUS.NORMAL
      if (v < 6.5) return STATUS.BORDERLINE
      if (v < 8.0) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'fasting_insulin',
    name: 'Fasting Insulin',
    category: 'Glucose & Metabolic',
    unit: 'µIU/mL',
    description: 'Baseline insulin level. Elevated values indicate insulin resistance even when glucose is normal.',
    source: 'Kanat M et al., Diabetes Care 2011; Kraft JR, Clin Chem Lab Med 2012',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 2 && v <= 6)  return STATUS.OPTIMAL
      if (v <= 10)           return STATUS.NORMAL
      if (v <= 15)           return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'uric_acid',
    name: 'Uric Acid',
    category: 'Glucose & Metabolic',
    unit: 'mg/dL',
    description: 'Metabolic byproduct. Elevated levels cause gout and are associated with metabolic syndrome and CVD.',
    source: 'ACR Gout Guidelines 2020; Johnson RJ et al., NEJM 2018;379:1148',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      const high = gender === 'female' ? 6.0 : 7.0
      const optimal = gender === 'female' ? 4.5 : 5.5
      if (v <= optimal) return STATUS.OPTIMAL
      if (v <= high)    return STATUS.NORMAL
      if (v <= high + 1) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── THYROID ──────────────────────────────────────────────────────────────
  {
    id: 'tsh',
    name: 'TSH',
    category: 'Thyroid',
    unit: 'mIU/L',
    description: 'Thyroid-stimulating hormone. The primary screening test for thyroid dysfunction.',
    source: 'ATA Hypothyroidism Guidelines 2014 (Thyroid 2014;24:1670); Biondi B & Cooper DS, NEJM 2019',
    genderSpecific: false,
    ranges: {},
    evaluate(v, gender, age = 35) {
      // Upper TSH limit rises with age: elderly have physiologically higher TSH
      // Surks MI et al., JAMA 2007;298:1158; Gencer B et al., JAMA Intern Med 2012
      const upperOptimal = age >= 70 ? 4.0 : age >= 60 ? 3.0 : 2.5
      const upperNormal  = age >= 80 ? 7.0 : age >= 70 ? 6.0 : age >= 60 ? 5.5 : 4.0
      if (v >= 0.5 && v <= upperOptimal) return STATUS.OPTIMAL
      if (v >= 0.4 && v <= upperNormal)  return STATUS.NORMAL
      if (v >= 0.1 && v <= upperNormal * 2.5) return STATUS.BORDERLINE
      if (v > upperNormal * 2.5)         return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'free_t4',
    name: 'Free T4',
    category: 'Thyroid',
    unit: 'ng/dL',
    description: 'Active thyroid hormone (thyroxine). Low levels confirm hypothyroidism; high indicates hyperthyroidism.',
    source: 'ATA Guidelines 2014; Ross DS et al., Thyroid 2016;26:1343',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 1.0 && v <= 1.5) return STATUS.OPTIMAL
      if (v >= 0.8 && v <= 1.8) return STATUS.NORMAL
      if (v >= 0.6 && v <= 2.0) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'free_t3',
    name: 'Free T3',
    category: 'Thyroid',
    unit: 'pg/mL',
    description: 'The biologically active form of thyroid hormone. Better reflects tissue thyroid activity than T4.',
    source: 'Bianco AC et al., Thyroid 2019;29:1541; Jonklaas J, Front Endocrinol 2017',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 3.0 && v <= 3.8) return STATUS.OPTIMAL
      if (v >= 2.3 && v <= 4.2) return STATUS.NORMAL
      if (v >= 1.8 && v <= 4.5) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── CBC ──────────────────────────────────────────────────────────────────
  {
    id: 'wbc',
    name: 'WBC',
    category: 'Complete Blood Count',
    unit: 'x10³/µL',
    description: 'White blood cell count. Indicates immune status; high suggests infection/inflammation, low may signal immune suppression.',
    source: 'NIH Clinical Center; Bain BJ, Blood Cells 2017',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 5.0 && v <= 7.5) return STATUS.OPTIMAL
      if (v >= 4.5 && v <= 11.0) return STATUS.NORMAL
      if ((v >= 3.5 && v < 4.5) || (v > 11.0 && v <= 13.0)) return STATUS.BORDERLINE
      if (v < 2.0 || v > 20.0) return STATUS.CRITICAL
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'hemoglobin',
    name: 'Hemoglobin',
    category: 'Complete Blood Count',
    unit: 'g/dL',
    description: 'Oxygen-carrying protein in red blood cells. Low levels indicate anemia; high may suggest polycythemia.',
    source: 'WHO Hemoglobin Concentrations for Diagnosis of Anemia 2011; NIH',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 13.0 && v <= 15.0) return STATUS.OPTIMAL
        if (v >= 12.0 && v <= 16.0) return STATUS.NORMAL
        if (v >= 10.0) return STATUS.BORDERLINE
        if (v >= 8.0)  return STATUS.ABNORMAL
        return STATUS.CRITICAL
      }
      if (v >= 14.5 && v <= 16.5) return STATUS.OPTIMAL
      if (v >= 13.5 && v <= 17.5) return STATUS.NORMAL
      if (v >= 11.0) return STATUS.BORDERLINE
      if (v >= 8.0)  return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'hematocrit',
    name: 'Hematocrit',
    category: 'Complete Blood Count',
    unit: '%',
    description: 'Percentage of blood volume occupied by red blood cells.',
    source: 'WHO 2011; NIH MedlinePlus',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 38 && v <= 44) return STATUS.OPTIMAL
        if (v >= 36 && v <= 46) return STATUS.NORMAL
        return v >= 30 ? STATUS.BORDERLINE : STATUS.ABNORMAL
      }
      if (v >= 42 && v <= 48) return STATUS.OPTIMAL
      if (v >= 41 && v <= 53) return STATUS.NORMAL
      return v >= 35 ? STATUS.BORDERLINE : STATUS.ABNORMAL
    },
  },
  {
    id: 'platelets',
    name: 'Platelets',
    category: 'Complete Blood Count',
    unit: 'x10³/µL',
    description: 'Blood cells essential for clotting. Low levels increase bleeding risk; high levels increase clot risk.',
    source: 'NIH; Rodeghiero F et al., Blood 2009;113:2386',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 200 && v <= 350) return STATUS.OPTIMAL
      if (v >= 150 && v <= 400) return STATUS.NORMAL
      if (v >= 100 || v <= 500) return STATUS.BORDERLINE
      if (v < 50 || v > 1000)   return STATUS.CRITICAL
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'mcv',
    name: 'MCV',
    category: 'Complete Blood Count',
    unit: 'fL',
    description: 'Mean corpuscular volume — red blood cell size. Low = iron/B6 deficiency; high = B12/folate deficiency or liver disease.',
    source: 'NIH; Aslinia F et al., J Natl Med Assoc 2006;98:1162',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 85 && v <= 95) return STATUS.OPTIMAL
      if (v >= 80 && v <= 100) return STATUS.NORMAL
      return STATUS.BORDERLINE
    },
  },

  // ─── METABOLIC PANEL ──────────────────────────────────────────────────────
  {
    id: 'alt',
    name: 'ALT',
    category: 'Liver Function',
    unit: 'U/L',
    description: 'Alanine aminotransferase. The most specific marker of liver injury. Elevation signals hepatocellular damage.',
    source: 'AASLD Practice Guidance 2023; Kwo PY et al., Am J Gastroenterol 2017;112:18',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      const optHigh = gender === 'female' ? 19 : 25
      const normHigh = gender === 'female' ? 30 : 40
      if (v <= optHigh)  return STATUS.OPTIMAL
      if (v <= normHigh) return STATUS.NORMAL
      if (v <= normHigh * 3) return STATUS.BORDERLINE
      if (v <= normHigh * 10) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'ast',
    name: 'AST',
    category: 'Liver Function',
    unit: 'U/L',
    description: 'Aspartate aminotransferase. Found in liver, heart, and muscle. Elevated in liver disease and muscle injury.',
    source: 'AASLD 2023; Newsome PN et al., Nat Rev Gastroenterol Hepatol 2018;15:701',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v <= 25) return STATUS.OPTIMAL
      if (v <= 40) return STATUS.NORMAL
      if (v <= 120) return STATUS.BORDERLINE
      if (v <= 400) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'ggt',
    name: 'GGT',
    category: 'Liver Function',
    unit: 'U/L',
    description: 'Gamma-glutamyl transferase. Sensitive marker of alcohol use, fatty liver, and bile duct issues.',
    source: 'Fraser A et al., Hepatology 2009;50:1394',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      const high = gender === 'female' ? 30 : 50
      if (v <= high * 0.6) return STATUS.OPTIMAL
      if (v <= high)       return STATUS.NORMAL
      if (v <= high * 2)   return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'albumin',
    name: 'Albumin',
    category: 'Liver Function',
    unit: 'g/dL',
    description: 'Protein made by the liver. Low levels reflect poor liver function, malnutrition, or chronic inflammation.',
    source: 'NIH; Don BR & Kaysen G, JASN 2004;15:600',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 4.0 && v <= 5.0) return STATUS.OPTIMAL
      if (v >= 3.5 && v <= 5.5) return STATUS.NORMAL
      if (v >= 3.0) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'bilirubin_total',
    name: 'Bilirubin (Total)',
    category: 'Liver Function',
    unit: 'mg/dL',
    description: 'Breakdown product of hemoglobin. High levels cause jaundice and indicate liver or hemolytic disease.',
    source: 'NIH; Fevery J, Liver Int 2008;28:592',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 0.2 && v <= 0.9) return STATUS.OPTIMAL
      if (v <= 1.2) return STATUS.NORMAL
      if (v <= 2.0) return STATUS.BORDERLINE
      if (v <= 5.0) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },

  // ─── KIDNEY FUNCTION ──────────────────────────────────────────────────────
  {
    id: 'creatinine',
    name: 'Creatinine',
    category: 'Kidney Function',
    unit: 'mg/dL',
    description: 'Muscle metabolism byproduct filtered by kidneys. Elevated levels indicate impaired kidney function.',
    source: 'KDIGO CKD Guidelines 2024; Levey AS et al., Ann Intern Med 2009;150:604',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 0.6 && v <= 0.9)  return STATUS.OPTIMAL
        if (v >= 0.5 && v <= 1.1)  return STATUS.NORMAL
        if (v <= 1.4) return STATUS.BORDERLINE
        return STATUS.ABNORMAL
      }
      if (v >= 0.8 && v <= 1.1) return STATUS.OPTIMAL
      if (v >= 0.7 && v <= 1.3) return STATUS.NORMAL
      if (v <= 1.7) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'bun',
    name: 'BUN',
    category: 'Kidney Function',
    unit: 'mg/dL',
    description: 'Blood urea nitrogen — kidney filtration marker. High levels indicate kidney dysfunction or high protein intake.',
    source: 'KDIGO 2024; NIH MedlinePlus',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 10 && v <= 16) return STATUS.OPTIMAL
      if (v >= 7 && v <= 20)  return STATUS.NORMAL
      if (v <= 30) return STATUS.BORDERLINE
      if (v <= 60) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'egfr',
    name: 'eGFR',
    category: 'Kidney Function',
    unit: 'mL/min/1.73m²',
    description: 'Estimated glomerular filtration rate. Primary measure of overall kidney function. Below 60 for >3 months = CKD.',
    source: 'KDIGO CKD Guidelines 2024 (Kidney Int 2024;105:S1-S69)',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 90)  return STATUS.OPTIMAL
      if (v >= 60)  return STATUS.NORMAL
      if (v >= 45)  return STATUS.BORDERLINE
      if (v >= 30)  return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },

  // ─── INFLAMMATION ─────────────────────────────────────────────────────────
  {
    id: 'hscrp',
    name: 'hsCRP',
    category: 'Inflammation',
    unit: 'mg/L',
    description: 'High-sensitivity C-reactive protein. The best validated inflammatory biomarker for cardiovascular risk stratification.',
    source: 'Ridker PM, NEJM 2002;347:1557; AHA/CDC Scientific Statement 2003 (Circulation 2003;107:499)',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 0.5)  return STATUS.OPTIMAL
      if (v < 1.0)  return STATUS.NORMAL
      if (v < 3.0)  return STATUS.BORDERLINE
      if (v < 10.0) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'homocysteine',
    name: 'Homocysteine',
    category: 'Inflammation',
    unit: 'µmol/L',
    description: 'Amino acid linked to cardiovascular disease, stroke, and cognitive decline. Elevated levels respond to B-vitamin supplementation.',
    source: 'Clarke R et al., NEJM 1991;324:1149; Refsum H et al., Annu Rev Med 1998',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v < 8.0)  return STATUS.OPTIMAL
      if (v < 12.0) return STATUS.NORMAL
      if (v < 15.0) return STATUS.BORDERLINE
      if (v < 30.0) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'esr',
    name: 'ESR',
    category: 'Inflammation',
    unit: 'mm/hr',
    description: 'Erythrocyte sedimentation rate. Non-specific marker of systemic inflammation; useful for monitoring inflammatory conditions.',
    source: 'Sox HC & Liang MH, Ann Intern Med 1986;104:515; NIH',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      const high = gender === 'female' ? 20 : 15
      if (v <= high * 0.5) return STATUS.OPTIMAL
      if (v <= high)       return STATUS.NORMAL
      if (v <= high * 2)   return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── VITAMINS & MINERALS ──────────────────────────────────────────────────
  {
    id: 'vitamin_d',
    name: 'Vitamin D (25-OH)',
    category: 'Vitamins & Minerals',
    unit: 'ng/mL',
    description: 'Crucial for bone health, immune function, and cardiometabolic health. Widespread deficiency globally.',
    source: 'Holick MF et al., Endocr Rev 2011;32:247; USPSTF Vitamin D Screening 2021; Endocrine Society Practice Guideline 2011',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 40 && v <= 80) return STATUS.OPTIMAL
      if (v >= 30 && v < 100) return STATUS.NORMAL
      if (v >= 20) return STATUS.BORDERLINE
      if (v >= 10) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'b12',
    name: 'Vitamin B12',
    category: 'Vitamins & Minerals',
    unit: 'pg/mL',
    description: 'Essential for neurological function, DNA synthesis, and red blood cell production. Deficiency causes neuropathy and megaloblastic anemia.',
    source: 'Stabler SP, NEJM 2013;368:149; NIH Office of Dietary Supplements',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 500 && v <= 900) return STATUS.OPTIMAL
      if (v >= 300) return STATUS.NORMAL
      if (v >= 200) return STATUS.BORDERLINE
      if (v >= 100) return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'folate',
    name: 'Folate (Serum)',
    category: 'Vitamins & Minerals',
    unit: 'ng/mL',
    description: 'B-vitamin essential for DNA synthesis and methylation. Deficiency causes neural tube defects and megaloblastic anemia.',
    source: 'Bailey LB et al., J Nutr 2015;145:475; WHO Guidelines on Serum Folate',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 10) return STATUS.OPTIMAL
      if (v >= 5)  return STATUS.NORMAL
      if (v >= 3)  return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'ferritin',
    name: 'Ferritin',
    category: 'Vitamins & Minerals',
    unit: 'ng/mL',
    description: 'Iron storage protein. Low = iron deficiency (even before anemia); high = iron overload, inflammation, or hemochromatosis.',
    source: 'Camaschella C, NEJM 2015;372:1832; WHO Iron Deficiency Anaemia 2001',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 35) {
      // Post-menopausal women (≥50) have higher ferritin; treat similarly to men
      // Milman N et al., Ann Hematol 2004;83:625
      const postMeno = gender === 'female' && age >= 50
      if (gender === 'female' && !postMeno) {
        if (v >= 30 && v <= 100)  return STATUS.OPTIMAL
        if (v >= 12 && v <= 150)  return STATUS.NORMAL
        if (v >= 10 && v <= 200)  return STATUS.BORDERLINE
        return v < 10 ? STATUS.CRITICAL : STATUS.ABNORMAL
      }
      if (v >= 50 && v <= 150)  return STATUS.OPTIMAL
      if (v >= 12 && v <= 300)  return STATUS.NORMAL
      if (v >= 10 && v <= 400)  return STATUS.BORDERLINE
      return v < 10 ? STATUS.CRITICAL : STATUS.ABNORMAL
    },
  },
  {
    id: 'iron',
    name: 'Serum Iron',
    category: 'Vitamins & Minerals',
    unit: 'µg/dL',
    description: 'Amount of iron in the blood. Interpreted together with ferritin and TIBC for iron deficiency assessment.',
    source: 'NIH Office of Dietary Supplements; Camaschella C, NEJM 2015',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 80 && v <= 130) return STATUS.OPTIMAL
      if (v >= 60 && v <= 170) return STATUS.NORMAL
      if (v >= 40) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'magnesium',
    name: 'Magnesium',
    category: 'Vitamins & Minerals',
    unit: 'mg/dL',
    description: 'Essential mineral for 300+ enzymatic reactions, muscle function, and glucose metabolism. Most Westerners are deficient.',
    source: 'Rosanoff A et al., Nutr Rev 2012;70:153; NIH Office of Dietary Supplements',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 2.0 && v <= 2.5) return STATUS.OPTIMAL
      if (v >= 1.7 && v <= 2.7) return STATUS.NORMAL
      if (v >= 1.5) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── HORMONES ─────────────────────────────────────────────────────────────
  {
    id: 'testosterone_total',
    name: 'Testosterone (Total)',
    category: 'Hormones',
    unit: 'ng/dL',
    description: 'Primary male sex hormone; important in both sexes for muscle, bone, energy, and libido.',
    source: 'Endocrine Society Clinical Practice Guideline 2018 (J Clin Endocrinol Metab 2018;103:1715)',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 35) {
      if (gender === 'female') {
        if (v >= 25 && v <= 55)  return STATUS.OPTIMAL
        if (v >= 15 && v <= 70)  return STATUS.NORMAL
        if (v >= 10 && v <= 100) return STATUS.BORDERLINE
        return STATUS.ABNORMAL
      }
      // Male testosterone declines ~1% per year after 30; optimal range shifts
      // Harman SM et al., J Clin Endocrinol Metab 2001;86:724
      const optLow  = age >= 60 ? 350 : age >= 40 ? 420 : 500
      const optHigh = age >= 60 ? 750 : age >= 40 ? 850 : 900
      const normLow = age >= 60 ? 220 : age >= 40 ? 270 : 300
      const normHigh = age >= 60 ? 900 : age >= 40 ? 950 : 1000
      if (v >= optLow  && v <= optHigh)  return STATUS.OPTIMAL
      if (v >= normLow && v <= normHigh) return STATUS.NORMAL
      if (v >= 150     && v <= 1200)     return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'free_testosterone',
    name: 'Free Testosterone',
    category: 'Hormones',
    unit: 'pg/mL',
    description: 'Biologically active fraction of testosterone (not bound to SHBG/albumin). More clinically relevant than total in some contexts.',
    source: 'Endocrine Society 2018; Rosner W et al., J Clin Endocrinol Metab 2007;92:405',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 35) {
      if (gender === 'female') {
        if (v >= 1.5 && v <= 4.0) return STATUS.OPTIMAL
        if (v >= 0.3 && v <= 5.0) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      // Free T declines more steeply than total T due to rising SHBG with age
      // Travison TG et al., J Clin Endocrinol Metab 2007;92:196
      const optLow  = age >= 60 ? 60 : age >= 40 ? 75 : 90
      const optHigh = age >= 60 ? 140 : age >= 40 ? 160 : 180
      const normLow = age >= 60 ? 35 : age >= 40 ? 45 : 50
      const normHigh = age >= 60 ? 180 : age >= 40 ? 200 : 220
      if (v >= optLow  && v <= optHigh)  return STATUS.OPTIMAL
      if (v >= normLow && v <= normHigh) return STATUS.NORMAL
      if (v >= 25) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'estradiol',
    name: 'Estradiol (E2)',
    category: 'Hormones',
    unit: 'pg/mL',
    description: 'Primary estrogen. Key for bone, cardiovascular, and brain health in both sexes.',
    source: 'Endocrine Society 2018; NIH; Santen RJ et al., J Clin Endocrinol Metab 2010',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 50 && v <= 200) return STATUS.OPTIMAL
        if (v >= 30 && v <= 400) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      if (v >= 20 && v <= 35) return STATUS.OPTIMAL
      if (v >= 10 && v <= 40) return STATUS.NORMAL
      if (v <= 60) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'dhea_s',
    name: 'DHEA-S',
    category: 'Hormones',
    unit: 'µg/dL',
    description: 'Adrenal androgen precursor. Declines 80–90% between age 25 and 70; associated with longevity and immune function.',
    source: 'Orentreich N et al., J Clin Endocrinol Metab 1984; Ennis GE et al., Psychoneuroendocrinology 2017',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 35) {
      // DHEA-S peaks ~age 25, declines ~10% per decade; ranges are strongly age-dependent
      // Orentreich N et al., J Clin Endocrinol Metab 1984;59:551
      if (gender === 'female') {
        const optLow  = age >= 60 ? 50  : age >= 50 ? 70  : age >= 40 ? 95  : 130
        const optHigh = age >= 60 ? 190 : age >= 50 ? 240 : age >= 40 ? 290 : 360
        const normLow = age >= 60 ? 25  : age >= 50 ? 45  : age >= 40 ? 60  : 90
        const normHigh = age >= 60 ? 240 : age >= 50 ? 310 : age >= 40 ? 370 : 420
        if (v >= optLow && v <= optHigh)   return STATUS.OPTIMAL
        if (v >= normLow && v <= normHigh) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      const optLow  = age >= 60 ? 80  : age >= 50 ? 120 : age >= 40 ? 160 : 220
      const optHigh = age >= 60 ? 250 : age >= 50 ? 320 : age >= 40 ? 370 : 430
      const normLow = age >= 60 ? 45  : age >= 50 ? 75  : age >= 40 ? 110 : 150
      const normHigh = age >= 60 ? 310 : age >= 50 ? 400 : age >= 40 ? 460 : 510
      if (v >= optLow && v <= optHigh)   return STATUS.OPTIMAL
      if (v >= normLow && v <= normHigh) return STATUS.NORMAL
      return STATUS.BORDERLINE
    },
  },
  {
    id: 'cortisol_am',
    name: 'Cortisol (AM)',
    category: 'Hormones',
    unit: 'µg/dL',
    description: 'Stress hormone. Should peak in morning. Chronically elevated cortisol is catabolic and immunosuppressive.',
    source: 'Endocrine Society 2015; Nieman LK, J Clin Endocrinol Metab 2018',
    genderSpecific: false,
    ranges: {},
    evaluate(v) {
      if (v >= 10 && v <= 18) return STATUS.OPTIMAL
      if (v >= 6  && v <= 23) return STATUS.NORMAL
      if (v >= 3  && v <= 30) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },
  {
    id: 'shbg',
    name: 'SHBG',
    category: 'Hormones',
    unit: 'nmol/L',
    description: 'Sex hormone-binding globulin. Regulates bioavailable testosterone and estradiol.',
    source: 'Endocrine Society 2018; Hammond GL, Endocr Rev 2011;32:565',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender) {
      if (gender === 'female') {
        if (v >= 30 && v <= 90) return STATUS.OPTIMAL
        if (v >= 18 && v <= 120) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      if (v >= 20 && v <= 40) return STATUS.OPTIMAL
      if (v >= 10 && v <= 57) return STATUS.NORMAL
      return STATUS.BORDERLINE
    },
  },
  {
    id: 'igf1',
    name: 'IGF-1',
    category: 'Hormones',
    unit: 'ng/mL',
    description: 'Insulin-like growth factor 1, mediates GH effects. Elevated in acromegaly; very low correlates with longevity in animal models.',
    source: 'Laron Z, Pediatr Endocrinol Rev 2008; Guevara-Aguirre J et al., Sci Transl Med 2011',
    genderSpecific: false,
    ranges: {},
    evaluate(v, gender, age = 35) {
      // IGF-1 declines after GH peak in early adulthood; age-specific reference intervals
      // Brabant G et al., Eur J Endocrinol 2003;148:479; IGF-1 normative data, LabCorp/Quest
      const optLow  = age >= 70 ? 55  : age >= 60 ? 70  : age >= 50 ? 85  : age >= 40 ? 95  : 115
      const optHigh = age >= 70 ? 155 : age >= 60 ? 175 : age >= 50 ? 200 : age >= 40 ? 215 : 235
      const normLow = age >= 70 ? 40  : age >= 60 ? 55  : age >= 50 ? 70  : age >= 40 ? 80  : 100
      const normHigh = age >= 70 ? 195 : age >= 60 ? 220 : age >= 50 ? 255 : age >= 40 ? 270 : 295
      if (v >= optLow  && v <= optHigh)  return STATUS.OPTIMAL
      if (v >= normLow && v <= normHigh) return STATUS.NORMAL
      if (v >= 30 && v <= 380) return STATUS.BORDERLINE
      return STATUS.ABNORMAL
    },
  },

  // ─── REPRODUCTIVE HORMONES ────────────────────────────────────────────────
  {
    id: 'amh',
    name: 'AMH',
    category: 'Reproductive Hormones',
    unit: 'ng/mL',
    description: 'Anti-Müllerian hormone — the gold-standard marker of ovarian reserve. Reflects the size of the remaining egg pool; declines steadily with age. Low AMH signals reduced fertility window. Not affected by cycle phase or hormonal contraceptives.',
    source: 'ASRM Practice Committee 2020 (Fertil Steril 2020;113:268); La Marca A et al., Hum Reprod 2017;32:1867; Nelson SM et al., Hum Reprod 2014',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 30) {
      // AMH is age-dependent: same absolute value means different things at 28 vs 38
      // Thresholds derived from La Marca 2017 normative curves + ASRM guidelines
      if (gender === 'male') {
        // Males: AMH not used for fertility; normal adult range
        if (v >= 0.7 && v <= 19) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      const optMin  = age >= 45 ? 0.4 : age >= 40 ? 0.8 : age >= 38 ? 1.2 : age >= 35 ? 1.5 : age >= 30 ? 2.0 : age >= 25 ? 2.5 : 3.0
      const normMin = age >= 45 ? 0.1 : age >= 40 ? 0.3 : age >= 38 ? 0.5 : age >= 35 ? 0.8 : age >= 30 ? 1.0 : age >= 25 ? 1.5 : 2.0
      const borderMin = age >= 45 ? 0.05 : age >= 40 ? 0.1 : age >= 35 ? 0.2 : 0.3
      // Excessively high AMH can indicate PCOS
      if (v > 10) return STATUS.BORDERLINE
      if (v >= optMin)  return STATUS.OPTIMAL
      if (v >= normMin) return STATUS.NORMAL
      if (v >= borderMin) return STATUS.BORDERLINE
      if (v > 0)          return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
  {
    id: 'fsh',
    name: 'FSH (Day 3)',
    category: 'Reproductive Hormones',
    unit: 'mIU/mL',
    description: 'Follicle-stimulating hormone measured on cycle Day 3. Elevated Day 3 FSH reflects the pituitary working harder to recruit follicles — a key ovarian reserve indicator. Results must be interpreted with Day 3 estradiol.',
    source: 'ASRM Practice Committee 2020; Broekmans FJ et al., Hum Reprod Update 2009;15:177; Scott RT et al., Fertil Steril 1989;51:651',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 30) {
      if (gender === 'male') {
        if (v >= 1.5 && v <= 8)   return STATUS.OPTIMAL
        if (v >= 1.0 && v <= 12)  return STATUS.NORMAL
        if (v <= 18)              return STATUS.BORDERLINE
        return STATUS.ABNORMAL
      }
      // Female Day 3 FSH — lower is better
      if (v >= 3 && v <= 7)  return STATUS.OPTIMAL
      if (v >= 3 && v <= 10) return STATUS.NORMAL
      if (v <= 15)           return STATUS.BORDERLINE
      if (v <= 25)           return STATUS.ABNORMAL
      return STATUS.CRITICAL   // >25 suggests menopause / POI
    },
  },
  {
    id: 'lh',
    name: 'LH (Day 3)',
    category: 'Reproductive Hormones',
    unit: 'mIU/mL',
    description: 'Luteinizing hormone. Triggers ovulation mid-cycle. An elevated Day 3 LH, or an LH:FSH ratio >2, is a hallmark of PCOS. Very low LH signals hypothalamic suppression (e.g., from under-eating or over-exercise).',
    source: 'ASRM Practice Committee 2020; Azziz R et al., J Clin Endocrinol Metab 2006;91:4237 (PCOS criteria)',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 30) {
      if (gender === 'male') {
        if (v >= 1.7 && v <= 6)  return STATUS.OPTIMAL
        if (v >= 1.5 && v <= 9)  return STATUS.NORMAL
        if (v <= 12)             return STATUS.BORDERLINE
        return STATUS.ABNORMAL
      }
      // Female Day 3 LH (follicular baseline)
      if (v >= 2 && v <= 7)  return STATUS.OPTIMAL
      if (v >= 1 && v <= 15) return STATUS.NORMAL
      if (v <= 20)           return STATUS.BORDERLINE
      return STATUS.ABNORMAL  // >20 Day 3 or high LH:FSH ratio suggests PCOS or LH surge
    },
  },
  {
    id: 'progesterone',
    name: 'Progesterone (Day 21)',
    category: 'Reproductive Hormones',
    unit: 'ng/mL',
    description: 'Mid-luteal progesterone (tested ~7 days after ovulation, typically Day 21 of a 28-day cycle) confirms that ovulation occurred. Values >3 ng/mL confirm ovulation; >10 ng/mL indicates a robust luteal phase supportive of implantation.',
    source: 'ASRM Practice Committee 2021 (Fertil Steril 2021;116:1400); Wathen NC et al., Br J Obstet Gynaecol 1984;91:396',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 30) {
      if (gender === 'male') {
        if (v >= 0.2 && v <= 1.4) return STATUS.NORMAL
        return STATUS.BORDERLINE
      }
      // Female mid-luteal (Day 21)
      if (v >= 10) return STATUS.OPTIMAL    // strong luteal phase
      if (v >= 3)  return STATUS.NORMAL     // ovulation confirmed
      if (v >= 1)  return STATUS.BORDERLINE // weak luteal phase / possible anovulation
      return STATUS.ABNORMAL                // likely anovulatory cycle
    },
  },
  {
    id: 'prolactin',
    name: 'Prolactin',
    category: 'Reproductive Hormones',
    unit: 'ng/mL',
    description: 'Pituitary hormone that stimulates milk production. Elevated prolactin (hyperprolactinemia) suppresses GnRH, blunting LH/FSH and causing irregular cycles, anovulation, and luteal phase defects. A common and treatable cause of infertility.',
    source: 'Endocrine Society Clinical Practice Guideline: Hyperprolactinemia (JCEM 2011;96:273); Casanueva FF et al., J Clin Endocrinol Metab 2006',
    genderSpecific: true,
    ranges: {},
    evaluate(v, gender, age = 30) {
      if (gender === 'male') {
        if (v >= 3 && v <= 12) return STATUS.OPTIMAL
        if (v >= 2 && v <= 18) return STATUS.NORMAL
        if (v <= 30)           return STATUS.BORDERLINE
        if (v <= 200)          return STATUS.ABNORMAL
        return STATUS.CRITICAL
      }
      if (v >= 5 && v <= 15) return STATUS.OPTIMAL
      if (v >= 2 && v <= 25) return STATUS.NORMAL
      if (v <= 40)           return STATUS.BORDERLINE
      if (v <= 200)          return STATUS.ABNORMAL
      return STATUS.CRITICAL  // >200 strongly suggests prolactinoma
    },
  },
  {
    id: 'tpo_antibodies',
    name: 'TPO Antibodies',
    category: 'Reproductive Hormones',
    unit: 'IU/mL',
    description: 'Thyroid peroxidase antibodies. Elevated TPO Ab indicates Hashimoto\'s thyroiditis, the most common cause of hypothyroidism. Even with a normal TSH, elevated TPO Ab in pregnancy significantly increase miscarriage and preterm birth risk by 2–3×.',
    source: 'ATA Guidelines for Thyroid Disease in Pregnancy 2017 (Thyroid 2017;27:315); van den Boogaard E et al., J Clin Endocrinol Metab 2011',
    genderSpecific: false,
    ranges: {},
    evaluate(v, gender, age = 30) {
      if (v < 9)    return STATUS.OPTIMAL
      if (v < 35)   return STATUS.NORMAL
      if (v < 100)  return STATUS.BORDERLINE
      if (v < 500)  return STATUS.ABNORMAL
      return STATUS.CRITICAL
    },
  },
]

export const CATEGORIES = [
  'Lipids',
  'Glucose & Metabolic',
  'Thyroid',
  'Complete Blood Count',
  'Liver Function',
  'Kidney Function',
  'Inflammation',
  'Vitamins & Minerals',
  'Reproductive Hormones',
  'Hormones',
]

export function getMarker(id) {
  return MARKERS.find(m => m.id === id)
}

export function evaluateStatus(marker, value, gender = 'male', age = 35) {
  if (value == null || isNaN(value)) return STATUS.MISSING
  return marker.evaluate(value, gender, age)
}

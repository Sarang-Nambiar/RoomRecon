// Deterministic PII masking for Singapore rental documents. Runs BEFORE any text reaches an LLM, the database or the UI.
// Pure functions, no I/O: safe to unit-test and to import anywhere.

export type PiiType = "NRIC/FIN" | "Phone" | "Email" | "Passport" | "Bank account" | "Address" | "Unit number" | "Postal code" | "Name";

export type MaskResult = {
  text: string;
  counts: Partial<Record<PiiType, number>>;
  total: number;
};

const ROAD = "(?:Road|Rd|Street|St|Avenue|Ave|Drive|Dr|Lane|Ln|Crescent|Cres|Close|Walk|Way|Rise|View|Link|Terrace|Place|Boulevard|Blvd|Central|Grove|Heights|Hill|Park|Loop)";

// Order matters: specific identifiers first so generic patterns can't eat part of them.
const RULES: { type: PiiType; re: RegExp; label: string }[] = [
  { type: "NRIC/FIN", re: /\b[STFGM]\d{7}[A-Z]\b/gi, label: "NRIC" },
  { type: "Email", re: /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, label: "EMAIL" },
  // Passport: labelled, or the common 1-2 letter + 7-8 digit shape.
  { type: "Passport", re: /(?<=passport(?:\s+(?:no\.?|number))?\s*[:#-]?\s*)[A-Z0-9]{6,10}\b/gi, label: "PASSPORT" },
  { type: "Passport", re: /\b[A-Z]{1,2}\d{7,8}\b/g, label: "PASSPORT" },
  // Bank accounts: labelled, or the 3-6-1 style dashed shape.
  { type: "Bank account", re: /(?<=(?:account|a\/c)(?:\s+(?:no\.?|number))?\s*[:#-]?\s*)\d[\d -]{7,16}\d/gi, label: "BANK_ACCOUNT" },
  { type: "Bank account", re: /\b\d{3}-\d{5,7}-\d{1,3}\b/g, label: "BANK_ACCOUNT" },
  // Phone: Singapore 8-digit numbers (3/6/8/9 prefix), optional +65. Not part of a longer number or money like $1,234,5678.
  { type: "Phone", re: /(?<![\d$])(?<!\d[,.])(?:\+?65[\s-]?)?[3689]\d{3}[\s-]?\d{4}(?!\d|[,.]\d)/g, label: "PHONE" },
  // Addresses.
  { type: "Address", re: /\b(?:Blk|Block)\s+\d{1,4}[A-Z]?(?:\s+[A-Z][A-Za-z']+){1,4}(?:\s+\d{1,2}\b)?/g, label: "ADDRESS" },
  { type: "Address", re: new RegExp(`\\b\\d{1,4}[A-Z]?\\s+(?:[A-Z][A-Za-z']+\\s+){1,3}${ROAD}\\b(?:\\s+\\d{1,2}\\b)?`, "g"), label: "ADDRESS" },
  { type: "Unit number", re: /#\s?\d{1,3}\s?-\s?\d{1,4}[A-Z]?\b/gi, label: "UNIT" },
  { type: "Postal code", re: /\b(?:Singapore|S)\s?\(?\d{6}\)?/g, label: "POSTAL" },
];

// "Landlord: Tan Ah Kow" -> the name is masked everywhere it appears in the document.
const NAME_AFTER_LABEL = /\b(?:Landlord|Landlady|Tenant|Lessor|Lessee|Owner|Agent|Witness)(?:'s)?(?:\s+name)?\s*[:\-]\s*([A-Z][A-Za-z'.-]+(?:\s+[A-Z][A-Za-z'.-]+){0,4})/g;
const NOT_NAMES = new Set(["the", "and", "or", "of", "to", "a", "an"]);

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function maskPii(input: string): MaskResult {
  let text = input;
  const counts: MaskResult["counts"] = {};
  const seen = new Map<string, string>(); // original -> placeholder, so repeats share one placeholder
  const per: Record<string, number> = {};
  const bump = (t: PiiType) => (counts[t] = (counts[t] ?? 0) + 1);

  const placeholder = (type: PiiType, label: string, original: string) => {
    const k = `${label}:${original.toLowerCase().replace(/\s+/g, " ")}`;
    let p = seen.get(k);
    if (!p) {
      per[label] = (per[label] ?? 0) + 1;
      p = `[${label}_${per[label]}]`;
      seen.set(k, p);
    }
    bump(type);
    return p;
  };

  // Names first: they're found by their label, then every occurrence is replaced.
  const names = new Map<string, string>();
  for (const m of text.matchAll(NAME_AFTER_LABEL)) {
    const name = m[1].trim().replace(/[.,]+$/, "");
    const role = m[0].match(/^\w+/)![0].toUpperCase();
    if (name.split(/\s+/).every((w) => NOT_NAMES.has(w.toLowerCase()))) continue;
    if (!names.has(name)) names.set(name, role === "LANDLADY" ? "LANDLORD" : role);
  }
  for (const [name, role] of [...names].sort((a, b) => b[0].length - a[0].length)) {
    text = text.replace(new RegExp(`\\b${escape(name)}\\b`, "g"), () => placeholder("Name", `${role}_NAME`, name));
  }

  for (const { type, re, label } of RULES) {
    text = text.replace(re, (match) => (match.startsWith("[") ? match : placeholder(type, label, match)));
  }
  const total = Object.values(counts).reduce((a, b) => a + (b ?? 0), 0);
  return { text, counts, total };
}

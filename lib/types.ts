export type Attr<T = unknown> = { value: T | null; evidence: string | null };
export type Mismatch = { attr: string; tagged: string; actual: string; evidence: string | null };
export type Agent = { id: string; name: string; agency: string; phone: string; personality: string };
export type Listing = {
  id: string; title: string; price: number; area: string; mrt: string | null;
  tags: string[]; description: string;
  derived: Record<string, Attr>; mismatches: Mismatch[];
  agent_id: string | null; agents?: Agent | null;
};
export type Profile = {
  id: string; name: string | null; pax: number | null; gender: string | null;
  nationality: string | null; occupation: string | null; pass_type: string | null;
  is_demo: boolean; onboarded: boolean;
};

export const PASS_TYPES = ["Citizen", "PR", "Employment Pass", "S Pass", "Work Permit", "Dependant's Pass", "LTVP", "Student Pass", "Other"];
export const GENDERS = ["Male", "Female", "Non-binary", "Prefer not to say"];

// Columns for listing queries: never ship the 1536-float embedding to the page.
export const LISTING_COLUMNS = "id,title,price,area,mrt,tags,description,derived,mismatches,agent_id";

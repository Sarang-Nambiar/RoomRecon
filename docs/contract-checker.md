# Contract checker

Upload a letter of intent (LOI) or tenancy agreement (TA). The page returns a summary and a rating for every clause.

```
PDF or sample
   │  /api/contracts   (must be signed in, 5 checks per 10 minutes)
   ▼
extract text (unpdf)  ──► too little text? "scanned PDFs aren't supported"
   ▼
mask personal details (lib/pii.ts)          ◄── nothing past this point sees the original
   ▼
model call with the masked text only (lib/contracts.ts)
   ▼
validate with zod ──► summary + clauses ──► page (also shows what was masked)
```

The PDF and its text are never saved.

## Masking (`lib/pii.ts`)

Pure functions, no network. Each match becomes a numbered placeholder such as `[NRIC_1]`. The same value gets the same placeholder every time it appears.

| Type | What it catches |
| --- | --- |
| Name | The name after `Landlord:`, `Tenant:`, `Lessor`, `Owner`, `Agent`, `Witness`, then every other occurrence of that name |
| NRIC/FIN | `S1234567D` shapes |
| Email | Standard addresses |
| Passport | After the word "passport", or one or two letters plus 7 to 8 digits |
| Bank account | After "account" or "a/c", or the dashed `012-345678-9` shape |
| Phone | Singapore 8-digit numbers with an optional `+65` |
| Address | `Blk 441 Clementi Avenue 3` and `22 Tampines Street 81` shapes |
| Unit number | `#09-117` |
| Postal code | `Singapore 120441` |

Money, dates and lease lengths are left alone, because the analysis needs them.

**It is rule-based, so it can miss things.** A misspelt label ("Landlrd:"), an address with no street word, or a phone number split oddly may get through. The results page shows the full masked text so the user can check, and the About page says so. The plan also lists an optional second pass by a model to catch leftovers. That isn't built.

Check it after any change: run `maskPii` over each sample in `lib/sample-contracts.ts` and look for any of the original values in the output.

## Analysis (`lib/contracts.ts`)

The system prompt gives the model a baseline for Singapore residential tenancies: deposit of about one month per year, notice before entry, small repairs paid by the tenant, a diplomatic clause, deposits refunded after proven deductions. The model returns JSON that is validated against `Analysis`:

```
document_type: "LOI" | "TA" | "other"
summary:       rent, deposit, lease_term, key_dates[], overview
clauses[]:     title, excerpt (a short verbatim quote), rating, explanation
rating:        "normal" | "check" | "unusual"
```

A rating the model gets wrong falls back to `check`, so a bad reply never looks like an all-clear. Text over 24,000 characters is cut, and the page says so.

## The page (`components/ContractChecker.tsx`)

Unusual clauses come first, then check, with the quoted wording highlighted. Normal clauses are collapsed. Rating is shown by shape (square, triangle, circle) and by word, not only by color. The "Not legal advice" note is always shown.

## Samples

`lib/sample-contracts.ts` holds three fictional contracts with made-up personal details: an LOI with a non-refundable good-faith deposit, a mostly standard 1-year TA, and a one-sided 2-year TA. To add one, append to `SAMPLES` with a unique `id`.

## Limits

- Text PDFs only. No OCR.
- 4 MB maximum, which keeps requests under Vercel's body limit.
- A free-tier model can take around 10 seconds, sometimes longer. The route allows up to 120 seconds.
- Not legal advice.

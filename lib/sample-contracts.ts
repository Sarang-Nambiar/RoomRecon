// Fictional sample contracts for the contract checker demo. Every name, ID, phone number and address is invented.
// They mix standard Singapore clauses with deliberately unfair ones so the checker has something to find.

export type SampleContract = { id: string; title: string; blurb: string; text: string };

export const SAMPLES: SampleContract[] = [
  {
    id: "loi-good-faith",
    title: "Letter of Intent, room in Clementi",
    blurb: "A one-page LOI with a non-refundable good-faith deposit.",
    text: `LETTER OF INTENT TO LEASE

Date: 4 December 2026

Landlord: Lim Siew Hwee
NRIC: S7412345D
Mobile: +65 9123 4567
Email: siewhwee.lim@examplemail.com

Tenant: Jason Ong Wei Ming
NRIC: S9234567H
Passport No: K1234567
Mobile: 8765 4321
Email: jason.ong@examplemail.com

Premises: Common room at Blk 441 Clementi Avenue 3 #09-117, Singapore 120441

1. The Tenant intends to lease the Premises for a term of 12 months commencing 1 February 2027 at a monthly rent of $1,450, inclusive of PUB utilities and wifi.

2. The Tenant shall pay a good-faith deposit of $1,450 (one month's rent) by PayNow or bank transfer to account number 012-345678-9 (DBS) on signing this Letter of Intent. This deposit is NON-REFUNDABLE in all circumstances, including where the Landlord decides not to proceed or withdraws from the lease for any reason.

3. The good-faith deposit will be converted to the security deposit upon signing of the Tenancy Agreement. If the Tenant does not sign the Tenancy Agreement within 7 days, the Landlord may retain the deposit and lease the Premises to any other party.

4. The Landlord may, at any time before the Tenancy Agreement is signed, change the monthly rent by up to $300 on written notice, and the Tenant shall accept the revised rent or forfeit the good-faith deposit.

5. The Tenant shall provide a copy of his employment pass and latest 3 payslips to the Landlord within 3 days of signing this Letter of Intent.

6. This Letter of Intent is governed by the laws of Singapore.

Signed by the Landlord: ______________   Signed by the Tenant: ______________
`,
  },
  {
    id: "ta-one-year",
    title: "Tenancy Agreement, 1-year lease in Tampines",
    blurb: "A mostly standard tenancy agreement with a couple of clauses to check.",
    text: `TENANCY AGREEMENT

This Agreement is made on 10 December 2026 between

Landlord: Tan Mei Ling (NRIC S8001234B), of 22 Tampines Street 81 #05-221, Singapore 520822, Tel 6789 1234 (the "Landlord")
and
Tenant: Rahul Menon (Passport No. M9876543), Mobile 9012 3456, Email rahul.menon@examplemail.com (the "Tenant").

Premises: Master room at 22 Tampines Street 81 #05-221, Singapore 520822.

1. TERM. The tenancy is for 12 months from 1 January 2027 to 31 December 2027.

2. RENT. The Tenant shall pay monthly rent of $1,900 on or before the 1st day of each month by bank transfer to account no. 123-456789-0.

3. SECURITY DEPOSIT. The Tenant shall pay a security deposit of $1,900 (equivalent to one month's rent) on signing. The Landlord shall refund the deposit within 14 days after the end of the tenancy, less any amount properly deducted for unpaid rent or damage beyond fair wear and tear, supported by receipts.

4. UTILITIES. PUB and wifi are included in the rent up to a combined fair-use limit of $120 per month. The Tenant shall pay any excess.

5. REPAIRS. The Tenant shall bear the cost of minor repairs and servicing not exceeding $200 per incident, including air-conditioner servicing every 3 months. The Landlord shall bear the cost of all other repairs, except those caused by the Tenant's negligence.

6. ACCESS. The Landlord may enter the Premises for inspection or repair on giving the Tenant at least 24 hours' notice, except in an emergency.

7. DIPLOMATIC CLAUSE. After the first 12 months, or earlier if the Tenant is posted out of Singapore or loses his work pass, the Tenant may terminate the tenancy by giving 2 months' written notice together with documentary proof.

8. EARLY TERMINATION. If the Tenant terminates the tenancy early other than under clause 7, the Tenant shall pay rent for the remaining months of the term or until the Landlord finds a replacement tenant, whichever is earlier.

9. RENEWAL. The tenancy may be renewed for a further term by written agreement at a rent to be agreed between the parties.

10. SUBLETTING. The Tenant shall not sublet the Premises or any part of it without the Landlord's written consent.

11. STAMP DUTY. Stamp duty on the Tenancy Agreement shall be borne equally by the Landlord and the Tenant.

Signed by the Landlord: ______________   Signed by the Tenant: ______________
`,
  },
  {
    id: "ta-two-year",
    title: "Tenancy Agreement, 2-year lease in Bishan",
    blurb: "A two-year agreement that is heavily one-sided toward the landlord.",
    text: `TENANCY AGREEMENT

Made on 11 December 2026

Landlord: Chua Boon Kiat, NRIC S6523456J, residing at 85 Bishan Street 12 #14-30, Singapore 570085, Tel +65 6234 5678, Email bk.chua@examplemail.com
Tenant: Priya Nair, FIN G1234567N, Mobile 9345 6789

Premises: Whole unit at Blk 120 Bishan Street 12 #14-30, Singapore 570120

1. TERM. The tenancy is for 24 months from 1 February 2027 to 31 January 2029. There is no right to terminate early for any reason, including relocation, loss of employment or change of work pass status. The Tenant shall remain liable for all rent for the full 24 months.

2. RENT. Monthly rent is $3,400, payable in advance by the 1st of each month. A late fee of $150 per day applies to any late payment.

3. SECURITY DEPOSIT. The Tenant shall pay a security deposit equal to 4 months' rent ($13,600). The Landlord may forfeit the whole deposit for any breach of this Agreement, however minor, and need not provide receipts or itemised deductions. The deposit is refunded only if the Landlord, in his sole discretion, is satisfied with the condition of the Premises.

4. REPAIRS. The Tenant shall pay for all repairs, maintenance and replacements of any fixtures, fittings, appliances and structural items in the Premises, regardless of cost or cause, including wear and tear.

5. ACCESS. The Landlord and his agents may enter the Premises at any time, with or without notice, for any purpose, including to show the Premises to prospective tenants or buyers.

6. RENEWAL. This tenancy renews automatically for successive terms of 24 months unless the Tenant gives 6 months' written notice before the end of the term. On each renewal the rent shall increase by an amount determined by the Landlord.

7. VISITORS. The Tenant shall not have overnight visitors. Any breach entitles the Landlord to terminate the tenancy immediately and forfeit the deposit.

8. SALE OF PREMISES. The Landlord may terminate this tenancy on 14 days' notice if he sells the Premises.

9. UTILITIES. The Tenant shall pay all utilities, a monthly town council service charge, and a flat administrative fee of $200 per month to the Landlord.

10. STAMP DUTY AND LEGAL FEES. The Tenant shall bear all stamp duty and the Landlord's legal fees for preparing this Agreement.

Signed by the Landlord: ______________   Signed by the Tenant: ______________
`,
  },
];

export const sampleById = (id: string) => SAMPLES.find((s) => s.id === id);

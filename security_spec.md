# Security Specification — AK AUWAL APP STORE

## 1. Data Invariants
1. **Owner-Only Storefront Mutations**: Only the verified store owner (`1auwalhashimsaad47@gmail.com` with `email_verified == true`) can create, update, or delete records in `/apps/{appId}` and `/admins/{adminUid}`.
2. **Draft Isolation on Public Queries**: Unauthenticated or non-owner visitors may only `get` or `list` documents in `/apps/{appId}` where `resource.data.published == true`.
3. **Strict PII Isolation on Enquiries**: Customer submissions in `/enquiries/{enquiryId}` contain PII (`fullName`, `whatsappPhone`). Public clients may only `create` valid enquiries with `status == 'new'` and `createdAt == request.time`. Only the verified store owner may `get`, `list`, `update`, or `delete` enquiries.
4. **Schema & Size Discipline**: Every string field enforces `.size()` bounds, document IDs match `^[a-zA-Z0-9_\-]+$` up to 128 characters, `screenshots` is strictly bounded to `<= 6` items, and shadow fields are blocked via `hasAll` + `hasOnly`.

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Unverified Admin Email Spoof**: Token with `email: "1auwalhashimsaad47@gmail.com"`, `email_verified: false` attempts `create` on `/apps/app1` -> **DENIED**.
2. **Public Draft Listing Scrape**: Unauthenticated `list` on `/apps` without filtering `published == true` -> **DENIED**.
3. **Public Single Draft Read**: Unauthenticated `get` on `/apps/draft1` where `published == false` -> **DENIED**.
4. **Shadow Field Injection on App**: Owner or attacker sends `isVerifiedByGoogle: true` extra field on `/apps/app1` -> **DENIED**.
5. **Shadow Field Injection on Enquiry**: Visitor sends `adminNotes: "approved"` extra field on `/enquiries/enq1` -> **DENIED**.
6. **Public PII Read on Enquiries**: Unauthenticated or random signed-in user attempts `get` or `list` on `/enquiries` -> **DENIED**.
7. **Status Bypass on Enquiry Create**: Visitor submits `/enquiries/enq1` with `status: "contacted"` instead of `"new"` -> **DENIED**.
8. **Backdated Timestamp Attack**: Client sends `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> **DENIED**.
9. **Immutable Timestamp Mutation**: Update attempts to alter `createdAt` or `ownerId` -> **DENIED**.
10. **ID Poisoning**: Document ID contains `/`, spaces, or exceeds 128 chars -> **DENIED**.
11. **Unbounded Screenshot Array**: `screenshots` list contains 7+ items or non-string element -> **DENIED**.
12. **Privilege Escalation on Admins**: Non-owner signed-in user attempts `setDoc` on `/admins/{uid}` -> **DENIED**.

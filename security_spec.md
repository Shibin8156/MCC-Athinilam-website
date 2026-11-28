# Firestore Security Specification (`security_spec.md`)

## 1. Data Invariants
1. `churchSettings/public` is publicly readable (`get` only) and never contains personal family phone numbers; only verified church admins (`isAdmin()`) may create or update it, with `updatedAt == request.time`, valid email format, and `updatedBy` matching the caller's verified email when provided.
2. `visitRequests/{requestId}`, `prayerRequests/{requestId}`, and `newsletterSubscribers/{subscriberId}` allow unauthenticated public `create` ONLY when `isValidId(id)` holds, `status` equals the initial state (`'new'` or `'active'`), `createdAt == request.time`, emails pass regex validation, `visitDate` matches `YYYY-MM-DD`, `guests` matches `^[0-9]{1,3}$`, and all strings obey strict `.size()` bounds.
3. All PII reads (`get`, `list`), `update`, and `delete` on `visitRequests`, `prayerRequests`, and `newsletterSubscribers` are strictly restricted to verified admins (`isAdmin()` with `email_verified == true`).
4. `admins/{uid}` cannot be written by non-admins (blocks self-escalation).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated `list` on `/visitRequests` -> `PERMISSION_DENIED`
2. Signed-in non-admin `get` on `/prayerRequests/req-1` -> `PERMISSION_DENIED`
3. Signed-in non-admin `list` on `/newsletterSubscribers` -> `PERMISSION_DENIED`
4. Shadow field (`isAdmin: true`) injected on `/visitRequests` create -> `PERMISSION_DENIED` (`hasOnly` rejection)
5. Fake status (`status: 'reviewed'`) on `/prayerRequests` create -> `PERMISSION_DENIED`
6. Spoofed timestamp (`createdAt: '2020-01-01'`) on `/newsletterSubscribers` create -> `PERMISSION_DENIED` (`request.time` check)
7. Oversized `requestText` (>2000 chars) on `/prayerRequests` -> `PERMISSION_DENIED`
8. Unverified email claim matching admin email (`email_verified: false`) -> `PERMISSION_DENIED`
9. Non-admin writing `/churchSettings/public` or admin forging another `updatedBy` email -> `PERMISSION_DENIED`
10. Non-admin creating `/admins/{uid}` self-promotion -> `PERMISSION_DENIED`
11. Oversized doc ID (>128 chars or special characters) on `/visitRequests/{id}` -> `PERMISSION_DENIED`
12. Changing immutable `createdAt` during admin `update` on `/visitRequests/{id}`, or malformed `email` / `visitDate` / `guests` -> `PERMISSION_DENIED`

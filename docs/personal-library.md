# Step 8 — Personal library

The existing JSON contract v1.1 remains unchanged. This is a browser-only prototype, not actual authentication, storage or authorization. Use fictional data only.

## Routes and responsibilities
- `/library/`: personal list, search (title, author, DOI, abstract), category/year/status filters, ten records per page; title order then entry ID. Empty library and no matches are distinct states.
- `/library/<entry_id>/`: personal record, public metadata, reading status, personal source link and file metadata. Existing URL name `library_detail` remains; the route now renders `library/library_detail.html` instead of the shared placeholder. Public article and shared detail routes remain unchanged.
- Both pages use `DemoAuth.currentUser()` and `MockStore` from previous steps. All data operations check active researcher and entry ownership. Direct access to another person's ID returns a generic not-found/access-denied message. This is a simulation only.

## Rules
- BR-03/04: use LibraryEntry.user_id, never Article.created_by to identify personal records. Only adjacent transitions queued ↔ reading ↔ finished; same status is a no-op. Update updated_at on actual change. The dashboard reads current records on navigation.
- Personal source is null or an HTTP(S) URL without embedded credentials. File metadata can be retained, replaced or removed independently of source and reading status. File checks use extension, MIME if available, size 1 byte–10 MiB inclusive, and a `%PDF-` marker within the first 1024 bytes. This is not a full PDF parser. Object URL is temporary; the binary is never persisted; `url` is null. Save clears the temporary preview. No fake file downloads.
- BR-13: after explicit confirmation delete only selected LibraryEntry and all summaries, notes, shares (active and revoked), comments and ratings referencing that entry. Other users' independent entries and their dependent records remain unchanged; public Article, users and categories remain unchanged. The confirmation shows dependent record counts. Cancel does not delete anything. Deletion reserves an unused ID via existing MockStore.nextId before changing each affected collection to prevent reuse of previously assigned IDs; gaps in IDs are intentional. Writes have best-effort rollback, not a real transaction. Avoid concurrent edits across tabs. Backend must use server-side transactions, ownership checks and referential integrity.
- Step 9 adds actual study UI for summaries/notes/PDF viewing (still subject to frontend file limitations); step 10 adds sharing and comments.

## Manual checks
Sign in as researcher_a, check only own entries, search/filter, page 2 if >10 entries, move a queued entry to reading then finished then back. Compare dashboard and another user's independent copy. Use a disposable article created in step 7 for routine deletion tests; for a cascade test use fixture entry 1 only after backing up demo data or accepting permanent removal. Inspect LocalStorage keys for dependent records and confirm article 1 and entry 12 survive. Verify invalid URLs and non-PDF files rejected, PDF preview works before save, and metadata remains after refresh. Test direct URL of another user's entry, empty account, mobile 360px, and logout. Do not clear storage just to match fixture counts.

Optional development test: `node tests/library.test.cjs` (Node 22 used in development, no Node required to run Django frontend).

# Step 6 — Researcher dashboard

## Scope
Read-only frontend overview for the signed-in researcher. Reuses Step 5 DemoAuth.currentUser() and MockStore.load(), existing Django routes, shared base, and the Baby Blue (#82EEFD) theme. No schema, seed, authentication, settings or backend changes. Other research pages remain placeholders until their own steps.

## Data and calculations
- Filter library_entries by user_id = current researcher id, not Article.created_by. All four reading counts refer to these entries. Completion = finished / total * 100, or 0 when total is zero. Display at most two fractional digits.
- Join articles by article_id for title, author and year. Show up to five most recently added personal entries, sorted by created_at descending, then ID descending for ties. Detail links use LibraryEntry.id, not Article.id.
- Summaries and notes: only rows associated with the researcher's own library entries.
- Active outgoing shares: is_active=true and owner entry belongs to current user. Active incoming shares: is_active=true, recipient_id=current user, valid owner entry, not self. Revoked shares do not count. Counts refer to share records, not unique articles.
- Recent activity: latest saved timestamp (updated_at or created_at) from owned entries, summaries, notes, outgoing shares, and own comments on owned or currently shared entries. Revoked outgoing shares may appear as the owner's own activity; revoked incoming shares do not expose past comments in this view. Only event labels and article titles, never note/summary/comment text. Five most recent; date descending with ID and kind as tie breakers. This is a snapshot, not an audit log or chronological history of all actions. Dates displayed UTC.
- Existing mock data is read, not modified. MockStore may initialize browser storage from seed on first load. Changes in other tabs and restored history pages trigger refresh; regular navigation reloads data. Authentication remains demo-only; no real security.

## Expected results with unchanged v1.1 fixture data
| User | Total | Queued | Reading | Finished | Completion | Summaries | Notes | Active sent | Active received |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| researcher_a | 11 | 4 | 4 | 3 | 27.27% | 1 | 2 | 2 | 0 |
| researcher_b | 2 | 1 | 1 | 0 | 0% | 1 | 1 | 0 | 1 |
| researcher_c | 1 | 0 | 0 | 1 | 100% | 0 | 0 | 0 | 1 |
| newly registered researcher | 0 | 0 | 0 | 0 | 0% | 0 | 0 | 0 | 0 |

## Verification
1. Run `python manage.py check`, then `python manage.py findstatic css/dashboard.css` and `python manage.py findstatic js/dashboard.js`.
2. Start the server; sign in with each demo researcher and compare with the table. Check recent article detail links, menu and empty state.
3. Refresh, sign out, sign in as another researcher. Confirm counts do not leak across users and admin/visitor redirects still work. Check mobile (360px), tablet and desktop. Inspect browser console.
4. Optional automated test using Node 18+ (not required for this Django project): `node tests/dashboard.test.cjs`. It tests calculations from original seed fixtures, not browser storage or Django rendering. Run before changing seed data. No npm dependencies.

## Limitations
No real authentication, file reading, API, database or mutation operations in this dashboard. Linked add/article/library/sharing features are implemented in later steps. No full audit trail. The dashboard is an auxiliary overview, not an additional business requirement or a change to the JSON contract.

## Step 11 integration
Active shares sent/received now require both owner and recipient to be active researcher accounts, in addition to the Share is_active flag. Deactivation preserves stored records; access resumes when both accounts are active unless the share was explicitly revoked. R-04 intentionally counts the stored active flag of records created in range (see administration-and-reports.md).

## Step 12 update
Article catalog is a separate dashboard section. Unique articles = count of distinct public Article IDs; Not in my library = public IDs absent from the current user's LibraryEntry.article_id set. No change to personal reading statuses or completion denominator. The link opens Articles with `status=not_added`; the Reset button restores all filters. Initial fixtures: A 1, B 10, C 11, new user 12 not added. No data migration.

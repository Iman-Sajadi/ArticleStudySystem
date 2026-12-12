# Phase 2 — Final test and acceptance record (Step 13)

## Scope and baseline
Apply only after Step 12 (`b2f6a21`). Reconstructed from supplied Step 3 v1.1 and Step 4–12 ZIPs, not a clone of the private repository. No new dependencies, URLs, JSON changes, real credentials or backend. Two small corrections: include abstract in article/library search (Phase 1 §2.3.5); hide revoked recipients' earlier comments from other recipients, retaining them for owner and admin moderation (SC-06). Reactivation restores visibility. Rating behavior unchanged. Current browser records are not overwritten.

## Automated verification (preparation environment)
Node v22: all eight `.test.cjs` files passed, including `final-integration.test.cjs` (seven scenarios and final cascade). `node --check` passed for all eight JS modules. Integration uses the real MockStore and DemoAuth in a Node VM with simulated storage, document shell and fixture fetch, and actual exported module functions. It does not execute browser DOM interactions or Django. No Node package dependencies. The fixtures are not modified. Django is not installed in the preparation environment; local runtime and live-browser acceptance remain for the student.

Optional developer command, if Node 18+ already installed (not required for the project):

```powershell
Get-ChildItem tests -Filter *.test.cjs | ForEach-Object {
    node $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "Test failed: $($_.Name)" }
}
```

## Browser setup
Use a new private browsing window (keep all tests in the same window and origin) or a separate browser profile. This isolates disposable test records from normal demo storage. Do not clear existing LocalStorage. Start server with `python manage.py check`, `python manage.py runserver`; navigate to `http://127.0.0.1:8000/`. All accounts use `Demo1234`. Use only fictional data and non-sensitive local test files. The private window can be closed after taking evidence.

| Test | Procedure | Expected result | Actual / evidence |
|---|---|---|---|
| SC-01 | Register final_test_reader / final_test_reader@example.com, attempt duplicate case-insensitively, login, refresh, logout, attempt dashboard URL | Duplicate rejected; researcher session persists until logout; signed-out redirected | Pending |
| SC-02 | New manual article: Final test article, Demo Test Author, 2024, DOI 10.1234/final-test, abstract Unique abstract search token zirconium; default category; re-enter DOI via https://doi.org/10.1234/FINAL-TEST; edit title; choose valid PDF and source URL; refresh | Existing duplicate suggested; one public record, personal queued entry, metadata retained; actual file not retained | Pending |
| SC-03 | Search zirconium (not in title), filter Uncategorized/Queued, open personal entry, move Queued to Reading to Finished; check dashboard; use not-added shortcut; try duplicate add | Abstract search matches, invalid jump unavailable, personal completion 100% for one entry; not-added agrees with list | Pending |
| SC-04 | Open PDF in viewer, save then edit summary, attach TXT; add two notes, edit one, delete one; reject invalid attachment | One summary, one remaining private note, attachment metadata persisted; PDF temporary | Pending |
| SC-05 | Share new entry with B (Comment, summary on) and C (View, summary off). B posts section comment, rates 5 and adds to library. C reads, cannot post or see summary. | B independent entry queued and empty personal fields; C read-only; neither sees private notes | Pending |
| SC-06 | Owner revokes B's share; B tries old shared URL; C opens still-active share; owner opens discussion; B checks own library; owner reactivates B | B denied shared URL, C no longer sees B's old comment, owner retains it, independent library remains, reactivation restores | Pending |
| SC-07 | Admin signs in, deactivates B, attempts B login, reactivates; create and rename category, reassign test article, attempt delete in-use category; moderate disposable comment; view R-01–04 | Account state changes without deleting data; category protected; reports recompute; invalid date range rejected | Pending |
| Cascade | Remove test owner's entry, verify B independent entry and public Article survive; remove B entry; admin deletes now-unreferenced article and empty test category | Only intended dependent records removed | Pending |
| Direct access | Guest attempts management/dashboard; researcher attempts admin URL; B tries owner's library entry URL; admin attempts researcher workspace | Redirect or generic denied message, UI only | Pending |
| Responsive | 18 routes at 360/768/1440 CSS pixels; check focus, menu, console/network, no document overflow | Layout usable; local CSS/JS loads | Pending |

Note: do not use original LibraryEntry 1 for destructive tests unless using isolated storage. New record IDs are determined by the app; do not assume an ID. Browser evidence can be saved outside the repository until checked for sensitive content.

## Seed baseline (fresh isolated storage, before adding test data)
R-01 total 5, active 4, inactive 1; monthly UTC Oct=1, Nov=2, Dec=2 (2026). R-02 public articles 12, current entries 14, subject categories 5, uncategorized articles 1. R-03 queued 5, reading 5, finished 4, completion 28.57%. R-04 summaries 2, notes 3, active share records 2, comments 3. A library 11 = 4 queued + 4 reading + 3 finished, progress 27.27%, not in library 1. Live values change during tests.

## Acceptance record — Step 13
- Commit confirmed by student screenshot: `f04a90c` (`HEAD -> main`, `origin/main`).
- Student reported completing the final tests without observing a problem. This is an overall acceptance report, not independent evidence for every individual row; the original row-level evidence remains unrecorded.
- Browser/viewport and exact run date for each final case were not supplied.
- Step 14 re-run: all eight Node test files passed on the reconstructed source (Node v22.16.0); 58 PASS lines; all eight JavaScript modules passed syntax checks. See `phase2-test-results.txt`.
- Remaining limitations: frontend-only security, temporary file bytes, no backend API/storage. Clean clone and publication checks remain on the student's system.
- Final result: student-reported acceptance of Step 13; delivery pending local repository review.

The traceability matrix is `requirements-traceability.md`. Phase 2 ends after Step 14 delivery, including the independent PDF document, repository link and final README. Keep repository private until final review; do not publish secrets or non-fictional files/history.

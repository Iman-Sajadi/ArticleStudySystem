# Step 10 — Sharing, comments and ratings

## Scope
Frontend simulation only. FR-11–14 and SC-05/06 are the core requirements; FR-18 (rating) and FR-19 (section comment) are optional features included using the v1.1 record shapes. BR-07–14 apply. No API, model, fixture, authentication or main CSS changes. Use only fictional data. All mock JSON and browser storage are inspectable; role/ownership guards are not security.

## Routes and views
- `/library/<entry_id>/`: owner collaboration panel, share form, existing shares, discussion and rating; placed under the study workspace. The owner can comment even without a share.
- `/sharing/`: Received (active only) and Sent (active/revoked) tabs, search by article or username, status filter and 10-item pagination.
- `/sharing/<share_id>/`: selected share context, shared bibliographic info, file metadata/source link, optionally the owner's summary and attachment metadata, discussion and rating. Owner can manage all shares on that entry. A receiver must be the recipient of that specific active share and both accounts must be active. A revoked share is accessible only by its owner. No private notes are loaded by this module or rendered.
- No URL is added; `share_detail` is connected to its own template. `entry_id` and `share_id` are different identifiers.

## Rules
- Only an active researcher who owns an entry may share it with another active researcher (no self-sharing). One share per entry/recipient. New shares default to view and show_summary=false. Editing or reactivating preserves ID and created_at, sets is_active=true and revoked_at=null. A revoked share remains in Sent; previous comments remain in the owner's discussion.
- View may read the discussion but may not post, edit or delete comments, or rate. Comment may post and manage only the author's own comments while permission remains active. Owner may manage only their own comments. Admin moderation (delete inappropriate comments only) is left to Step 11, not exposed to researchers. Prior comments survive downgrade/revocation. Discussion belongs to the owner library entry, not to an individual share or public article.
- show_summary is independent of permission; false hides summary content and attachment metadata. Private notes are never shared. The owner's source link and PDF metadata are visible only in an authorized context. Links restricted to HTTP(S) without credentials. File bytes unavailable; no fake downloads. Backend must authorize real downloads.
- Add to my library creates an independent queued entry with null source_url and article_file, no copied summary, notes, comments, ratings or shares. An existing entry is returned unchanged. Revocation does not delete it.
- Optional FR-18 implementation follows proposed v1.1 policy: owner and active Comment recipients may rate 1–5, one rating per user per owner library entry, editable; mean of stored ratings in that discussion (including historical ratings, which are retained on revocation). No global rating or rating deletion feature. This policy is a proposed interpretation, not a phase-1 requirement detail. FR-19 is an optional free-text section label (not anchored to PDF positions). Comment text max 5000 and section max 120 characters are UI design decisions; blank comments rejected.
- Library cascade from Step 8 removes shares/comments/ratings on deleted owner entry, not independent entries. Dashboard uses the same MockStore, so counts and current-record activity update on revisit. Dashboard's existing historical-count semantics are unchanged; active received list additionally checks owner activity. Step 11 should align dashboard active counts with disabled-account policy if needed.
- Same-origin localStorage only; cross-tab storage events refresh share views, including revocation, on supported browsers. Operations re-read session and records before mutation. No atomic transactions or concurrency guarantee; use one tab for changes. No real access control, data encryption, file upload or multi-device sync.

## Manual tests (initial fixture; browser mutations may change counts)
1. A: Sent has 3 (2 active, 1 revoked). B: Received has share 1 (Comment, summary visible). C: Received has share 2 (View, summary hidden); share 3 revoked is not accessible to C.
2. A opens library/1, creates share for another eligible account (or edits existing B/C). Check no duplicate pair, no self or inactive/admin recipient. Change B to View and hide summary; then restore Comment and visible summary.
3. B opens sharing/1; post a comment with section Methodology, edit, cancel/delete own comment. Cannot edit A's. C sharing/2 can read but cannot write, rate or see owner summary. B cannot use sharing/2. Neither sees notes.
4. C adds article from sharing/2 if not already in library. New queued independent entry; repeat does not create duplicates. A revokes share 2; C cannot open it but independent library remains. A can still see the discussion. A reactivates same share ID, then C regains access.
5. A/B rating 1–5; edit own score; no duplicate. C View cannot rate. Test mobile width 360 and console. Keep sample entries for Step 11.
6. Run `python manage.py check`, `findstatic css/sharing.css`, `findstatic js/sharing.js`. Optional Node test `node tests/sharing.test.cjs` from root; Node not required for Django/browser.

## Step 13 clarification (SC-06)
Revoked recipients’ previous comments remain visible to the owner and administrative moderation, but are hidden from other recipients while the author’s share is revoked. Reactivation makes them visible again. Stored comments and report counts are unchanged by revocation.

# Phase 2 — Requirements traceability matrix

ArticleStudySystem | Phase 2 delivery | JSON contract v1.1

Sources: final Phase 1 datasheet, §§2.3.5, 3.1–3.5, 4.1–4.2 (printed pp. 3–12); Phase 2 instructions, §§2–5 (printed pp. 3–6). Repository: https://github.com/Iman-Sajadi/ArticleStudySystem (private during development). This is the independent page-to-requirement document in Markdown; final PDF submission is Step 14. Use Case labels follow the Phase 1 diagram; optional FR-18/19 are extensions not drawn there. Owner and recipient are contextual permissions of Researcher, not account roles. All implementation claims below concern the frontend prototype, not real server authorization.

## Pages, functional requirements, use cases and roles

| Route / page | FR | Related Use Case | Scenario | Allowed role |
|---|---|---|---|---|
| `/` Home | supports FR-01,02 | Register; Log in / Log out | SC-01 | Visitor, researcher, admin |
| `/register/` Register | FR-01 | Register | SC-01 | Visitor (creates researcher only) |
| `/login/` Sign in | FR-02 | Log in / Log out | SC-01 | Visitor with valid demo account |
| `/dashboard/` Dashboard | FR-02,05,06,07; summaries/notes/shares indicators | Personal reading library; Update reading status; Search and filter | SC-01,03 | Researcher |
| `/articles/` Articles | FR-03,05,06 | Article metadata CRUD; Search and filter; Personal reading library | SC-02,03 | Researcher |
| `/articles/add/` Add article | FR-03,04,06 | Article metadata CRUD; Attach PDF / URL; Personal reading library | SC-02 | Researcher |
| `/articles/<article_id>/edit/` Edit article | FR-03 | Article metadata CRUD | SC-02 | Researcher creator, subject to BR-01 |
| `/articles/<article_id>/` Article details | FR-03,06 | Article metadata CRUD; Personal reading library | SC-02,03 | Researcher |
| `/library/` My library | FR-05,06,07 | Search and filter; Personal reading library; Update reading status | SC-03 | Researcher, own records |
| `/library/<entry_id>/` Library article / Study workspace / Collaboration | FR-04,06,07,08,09,10,11,13,14,18,19 | Attach PDF / URL; Personal reading library; Update reading status; Write / edit summary; Attach summary file; Manage private notes; Share article (owner); Comments; Revoke sharing (owner) | SC-02–06 | Researcher, owner only |
| `/sharing/` Shared articles | FR-11,12,14 | Incoming shared articles; Share article (owner); Revoke sharing (owner) | SC-05,06 | Researcher, own sent/received shares |
| `/sharing/<share_id>/` Shared article | FR-11,12,13,14,18,19 | View shared article; Personal reading library; Comments (Comment only); Revoke sharing (owner) | SC-05,06 | Owner or permitted active recipient |
| `/management/` Management overview | supports FR-15,16,17; BR-11 | Manage user accounts; Manage categories; Four admin reports; moderation | SC-07 | Admin |
| `/management/users/` Manage users | FR-15 | Manage user accounts | SC-07 | Admin |
| `/management/categories/` Categories | FR-16 | Manage categories | SC-07 | Admin |
| `/management/articles/` Article metadata | FR-03; BR-01,13 | Article metadata CRUD | SC-07 (administrative extension) | Admin |
| `/management/articles/<article_id>/edit/` Edit metadata | FR-03; BR-01 | Article metadata CRUD | SC-07 (administrative extension) | Admin |
| `/management/reports/` Reports | FR-17 | Four admin reports | SC-07 | Admin |

Logout is a header/sidebar operation, not a separate page (FR-02). Comment moderation is within Overview. FR-18/19 are optional controls in the collaboration views, not separate routes. File selection and the browser PDF viewer are embedded in article/library forms. Report selection is within a single page. Native Django `/admin/` is not the custom management UI.

## FR verification index

| FR | Visible interaction | Test reference | Scope |
|---|---|---|---|
| 01 | Register, duplicate username/email checks | SC-01 | Demo shared password, no real account |
| 02 | Login, logout, role redirects | SC-01 | SessionStorage, not real server session |
| 03 | Article CRUD, duplicate/ownership checks | SC-02,07 | Mock metadata |
| 04 | PDF/URL selection, validation and preview | SC-02 | Metadata only persists; file bytes temporary |
| 05 | Title/author/DOI/abstract search; category and personal status filters | SC-03 | Client filtering, 10 per page |
| 06 | Add/remove library entry | SC-03,06; cascade | Independent records |
| 07 | Queued/Reading/Finished | SC-03 | Adjacent transitions |
| 08 | Create/edit single summary | SC-04 | Text persists locally |
| 09 | Select/replace summary attachment | SC-04 | Metadata only persists |
| 10 | Private notes CRUD | SC-04,05 | UI isolation only |
| 11 | Share, recipient and permission controls | SC-05 | Mock relationship |
| 12 | Received view and independent add | SC-05,06 | No private data copied |
| 13 | Comment CRUD and authorization | SC-05,06,07 | Owner/Comment, author-only edit/delete |
| 14 | Revoke share | SC-06 | Retain prior comments for owner; independent entry retained |
| 15 | Users activate/deactivate | SC-07 | Mock account state |
| 16 | Category create/edit/delete permitted | SC-07 | Reserved default protected |
| 17 | R-01–04 | SC-07 | Live mock aggregates |
| 18 (optional) | 1–5 rating | SC-05 | One per user/entry; owner or Comment |
| 19 (optional) | Section label on comment | SC-05 | Text label, no PDF anchoring |

## Business rules

| BR | Check | Evidence (logic tests) |
|---|---|---|
| 01 | Public metadata vs personal entry; author/admin edit rules | articles, final-integration |
| 02 | Normalized DOI uniqueness; similar no-DOI warning | articles; browser confirmation still required |
| 03 | Unique user/article entry | articles, sharing, final-integration |
| 04 | Initial queued; adjacent transitions, independent state | library, final-integration |
| 05 | Single summary and attachment, owner-only edit | study, final-integration |
| 06 | Multiple private notes never shared | study, sharing, final-integration |
| 07 | Optional summary/attachment visibility, no recipient edits | sharing, final-integration |
| 08 | View versus Comment | sharing, final-integration |
| 09 | No self-sharing; unique pair, update/reactivate | sharing, final-integration |
| 10 | Independent recipient entry, no personal data copied | sharing, final-integration |
| 11 | Author-only comment changes, admin removal | sharing, administration, final-integration |
| 12 | Revoke blocks access, old comments retained for owner, independent entry retained | sharing, final-integration |
| 13 | Entry cascade; public Article retained; delete Article only when unreferenced | library, articles, final-integration |
| 14 | Admin-only activation, inactive login/access denied, no data deletion | administration, final-integration |
| 15 | Admin-only categories; referenced category protected | administration, final-integration |
| 16 | PDF 10 MiB; summary PDF/TXT/DOCX 5 MiB; server validation and private downloads deferred | articles, library, study; manual viewer test |

## Non-functional and phase-specific verification

- Input checks, role/ownership guards and data isolation are implemented as demonstrations only. Real password hashing, server session, CSRF, API authorization, private file serving and server-side file validation are deferred to backend. No real personal data allowed.
- 10-row article/search pagination: covered by logic tests and manual browser checks. No claim about server performance or scalability.
- Responsive desktop/tablet/mobile, shared layout, keyboard focus, feedback: Step 12 manual checks, Step 13 final acceptance. No WCAG certification.
- JSON v1.1 unchanged; nine mock files. Integration tests assert IDs, references and uniqueness on exercised data and verify original fixture bytes unchanged. No backend models/REST API or extraction/Crossref/OCR in phase 2.
- R-02 counts current library entries, not historical add events; R-04 uses record creation in inclusive UTC date range and current `is_active` flag, not historical state. Dashboard effective shares additionally require active users.

See `final-testing.md` for procedure and evidence status. The student reported successful Step 13 acceptance at commit f04a90c; individual browser evidence is not independently verified. Logic PASS is not a full end-to-end browser pass.

# Step 12 — Responsive design and validation

This update is applied to the committed Step 11 frontend. It adds no API, database writes, dependencies or URL routes. Do not clear browser storage or replace JSON fixtures. All existing category IDs and references are preserved.

## Dashboard and category presentation
- Reading statistics remain personal; `Not in my library` belongs to a separate catalog section. It counts distinct public Article IDs not in the user's personal entry set. A shortcut opens Articles with `status=not_added`. Reading completion remains finished / personal entries.
- Subject categories exclude the reserved Uncategorized bucket; the overview and R-02 separately count uncategorized articles. Keep the bucket in all article totals and filters, place it last, and preserve its ID and default-selection behavior. The chart uses neutral gray for that bucket.

## Shared interface and validation
- `polish.css` loads after page-specific styles: long words and usernames wrap, flex/grid children may shrink, mobile controls have a 44px minimum height, forms and PDF frame stay within their container, tab and pagination rows wrap, keyboard focus uses the existing dark accent, reduced motion preference is respected. No global overflow-hiding rule.
- Login/register error messages are linked to inputs with `aria-describedby`; existing `aria-invalid` and field focus behavior is retained. The demo account table explicitly shows initial status, not live status.
- Article and library source URLs must start with explicit `http://` or `https://`, have a hostname, and contain no credentials, internal whitespace or backslashes. Empty input removes/omits the optional URL. Article category defaults only when blank; invalid supplied IDs are rejected.
- Existing business rules, file type and size limits, read-only report calculations, and demo-only access checks remain unchanged. The frontend is not secure authentication, file storage, or a full audit log. No claims of WCAG certification.

## Local verification checklist
Run `python manage.py check`, `python manage.py findstatic css/polish.css`, `python manage.py runserver`. Use Ctrl+F5 after copying files. At 360, 768 and 1440 CSS pixels check the following pages (18 route types): Home; Login; Register; Dashboard; Articles; Add article; Article details; Edit article (use an owned unreferenced article for researcher); My library; Library article; Shared articles; Shared article; Management overview; Manage users; Categories; Manage article metadata; Edit article metadata; Reports. Use suitable demo users and record IDs. Verify offcanvas open/close, keyboard focus, readable wrapping and absence of unexpected horizontal document overflow. A table may scroll inside its own responsive wrapper; the embedded browser PDF may have its own controls.

Verify the dashboard's Not in my library count against the Articles filter. Add an existing public article to the library, then remove a disposable entry; the catalog count changes appropriately and reading progress uses only personal records. Check a new account. As admin compare category count and chart sum with public Article count; Data Science precedes Uncategorized with the seed order, and default remains last after adding categories. Check an invalid date range in R-04. Test empty fields, invalid URLs, invalid/oversize files, duplicate titles/DOI behavior, note and comment validation, and role redirects. Do not delete the original sample library entry used in later scenarios.

Optional developer tests: `node tests/polish.test.cjs` and all existing `.test.cjs` files (Node 18+, no npm dependencies; not required for running the project).

## Verification performed in preparation
All seven JavaScript test files and JavaScript syntax checks passed with the provided v1.1 fixture files. Static template layout checks: 18 route templates rendered using a limited template conversion, three viewports (360/768/1440), local Chromium and Bootstrap 5.3.6 as a test-only substitute; no document horizontal overflow detected in those 54 static checks. Long username and selected output-region stress fixtures were included. This is not a full Django or browser interaction test. Django was not installed in the preparation environment and local HTTP navigation was blocked. The user's installed Bootstrap and live Django server must be checked manually. No substitute Bootstrap files are included in this update.

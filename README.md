# ArticleStudySystem

A scientific article study, summary and review system — Web Programming course, Phase 2 (Frontend).

## Scope
This is an interactive frontend prototype. It uses Django Templates for HTML rendering and named routes, local Bootstrap 5.3, CSS and vanilla JavaScript. MockStore loads nine JSON collections (contract v1.1) and persists changes in browser LocalStorage. DemoAuth stores a demo user ID in SessionStorage. No real authentication, REST API, application database integration, server file storage or multi-user synchronization is implemented in Phase 2. Use fictional information and non-sensitive test files only.

## Features
- Registration, sign-in/sign-out and role-aware navigation.
- Public article metadata, search (title, author, DOI, abstract), category/year/reading-status filters, pagination, duplicate detection and permitted CRUD.
- Independent personal libraries, Queued / Reading / Finished, reading and catalog statistics.
- Local PDF preview, summaries with attachment metadata and private notes.
- Sharing (View / Comment, optional summary visibility), independent recipient library, revocation/reactivation, comments, section labels and 1–5 ratings.
- Custom management workspace: users, categories, article metadata, moderation and R-01–R-04 reports.
- Responsive desktop/tablet/mobile layouts; Baby Blue (`#82EEFD`) primary theme.

## Run locally (Windows / PowerShell)
Requirements: Python 3.12 (tested student environment 3.12.6), Git; a modern browser with JavaScript enabled. Install Python dependencies from `requirements.txt`. Django 5.2 is used; local Bootstrap assets are included in the repository and no Node.js or npm is needed to run the application.

```powershell
git clone https://github.com/Iman-Sajadi/ArticleStudySystem.git
cd ArticleStudySystem
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe manage.py check
.\.venv\Scripts\python.exe manage.py runserver
```

Open http://127.0.0.1:8000/ in your browser. The development server is for local demonstration only. Django may warn about unapplied built-in migrations; the prototype itself does not use Django's authentication database. If you want to initialize Django's default tables locally, run `.\.venv\Scripts\python.exe manage.py migrate`. Do not commit the generated database. The custom management interface is `/management/`, not Django's `/admin/`.

## Demo accounts
All use the intentionally public demo password `Demo1234`. It is not a real credential.

| Username | Role | Initial state |
|---|---|---|
| `researcher_a` | Researcher | Active |
| `researcher_b` | Researcher | Active |
| `researcher_c` | Researcher | Active |
| `demo_admin` | Admin | Active |
| `inactive_user` | Researcher | Inactive (login rejected) |

New registrations create researcher accounts only. To start from the original fixtures, open a fresh private browser window (keep it open during a multi-role demo). Do not clear existing browser data unless you intend to discard it. Use the same origin throughout. Changes are local to the browser and do not modify the JSON files or GitHub. Logout clears the demo session, not the mock records.

## Project structure
```
ArticleStudySystem/
  config/            Django configuration and frontend URL routing
  templates/         Shared and feature-specific Django templates
  static/
    css/             Shared and page-specific styling
    js/              MockStore, DemoAuth and feature modules
    data/            Nine JSON fixtures (v1.1)
    images/          Local images (if used)
    vendor/bootstrap/ Local Bootstrap CSS, JS and MIT license
  docs/              Data contract, design, traceability and tests
  tests/             Eight JavaScript test scripts
  manage.py
  requirements.txt
  README.md
```

## Tests and documentation
The eight test files are dependency-free Node scripts. Node 18+ is optional for running these tests, not required for the Django prototype.

```powershell
Get-ChildItem tests -Filter *.test.cjs | ForEach-Object {
    node $_.FullName
    if ($LASTEXITCODE -ne 0) { throw "Test failed: $($_.Name)" }
}
```

- [JSON data contract v1.1](docs/data-contract.md)
- [Navigation](docs/frontend-navigation.md)
- [Requirements traceability](docs/requirements-traceability.md)
- [Final testing and acceptance](docs/final-testing.md)
- [Automated test output](docs/phase2-test-results.txt)
- [Delivery checklist](docs/phase2-delivery.md)

## Limitations / future backend
The PDF viewer uses the browser and a temporary Object URL. Only file metadata persists; PDF and attachment bytes must be selected again after reload. Article PDF limit: 10 MiB. Summary attachments: PDF, TXT or DOCX, 5 MiB. Filename-based title suggestions and manual metadata entry are available; internal PDF metadata/text extraction and any approved DOI/Crossref lookup are future work. UI permissions are demonstrations only and can be bypassed by editing client storage. Real authentication, server-side authorization/validation, protected downloads, DRF and SQLite business data integration belong to the subsequent phase. No AI summarization, OCR, PDF editing or external synchronization is implemented.

Bootstrap is distributed under its MIT license; see `static/vendor/bootstrap/LICENSE.txt`.

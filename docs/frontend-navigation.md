# Step 4 — Shared layout and navigation

This is a local frontend prototype. No models, database migration, API or authentication are implemented. The workspace role is selected by the preview route, not by an authenticated user. All preview URLs are intentionally open and show no personal data. Remove the preview entry links and replace Exit preview with demo logout when Step 5 adds mock authentication; enforce authorization on the server in the backend phase.

## Design
English LTR, Bootstrap 5.3 local files, Baby Blue primary (#82EEFD), dark text on primary backgrounds, dark cyan (#155E75) for readable accents and outline buttons, dark sidebar, system font. Use the same base template and header/footer on every page. Sidebar collapses into Bootstrap offcanvas below 992px. No external fonts or CDN.

## Routes
- P-01 `/` Home
- P-02 `/register/` Register
- P-03 `/login/` Login
- P-04 `/dashboard/` Researcher dashboard
- P-05 `/articles/` Article list
- P-06 `/articles/add/`, `/articles/<article_id>/edit/` Article form
- P-07 `/library/` My library
- P-08 `/articles/<article_id>/`, `/library/<entry_id>/`, `/sharing/<share_id>/` Article detail contexts
- P-09 `/sharing/` Shared articles
- P-10 `/management/`, `/management/users/`, `/management/categories/`, `/management/reports/` Administration sections
- Additional administrative metadata routes: `/management/articles/`, `/management/articles/<article_id>/edit/` reuse P-05 and P-06.

IDs in preview links are illustrative. No lookup occurs at this stage. All records and permissions will be handled in later steps. The active sidebar item identifies the current section, including detail or form routes. The home preview and placeholder links are temporary. Existing `/admin/` may remain configured for Django's own backend admin but is not the custom management UI; do not use it as part of this phase.

## Integration
Add `include` to the django.urls import in config/urls.py and append `path('', include('config.frontend_urls')),` to its urlpatterns. Preserve existing settings and paths. No dependencies or JSON changes are required.

## Manual test
Run `python manage.py check`, `python manage.py findstatic css/main.css`, and `python manage.py runserver`. Open the home page and both preview workspaces, follow all links, check active navigation, test collapse and offcanvas at 375px, 768px and desktop widths. Confirm existing Bootstrap is loaded from local static files. Confirm no 404 or browser-console errors. Check git diff before committing.

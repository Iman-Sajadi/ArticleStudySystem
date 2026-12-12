# Phase 2 — Delivery checklist

Repository: https://github.com/Iman-Sajadi/ArticleStudySystem
Baseline: `f04a90c` (student screenshot confirms main/origin/main). Final commit and public access are to be checked locally.

- [ ] Review README and docs, including unchanged JSON v1.1 schema.
- [ ] Verify `requirements.txt`, `manage.py`, `config/settings.py`, `config/urls.py`, and local Bootstrap CSS/JS/license are tracked.
- [ ] Ensure `.venv/`, `__pycache__/`, `*.pyc`, `.env`, local databases and private uploads are ignored and not tracked. Inspect current tree AND full commit history for secrets and private files before publishing. Any initial Django development SECRET_KEY must not be a real/reused deployment secret; rotate/revoke actual exposed credentials and remove sensitive history before public release. Keep private if unresolved.
- [ ] Run Django check and findstatic; commit documentation and push.
- [ ] Clone into a separate directory and follow README; test researcher/admin login, dashboard, articles, library, sharing and reports.
- [ ] Change repository visibility only after privacy review and course policy check. Verify public link without signing in.
- [ ] Review the separate PDF, including student details, repository URL, traceability table, limitations and illustrative development screenshots. Submit one PDF in Quera using `Phase2_401103229_ImanSajadi.pdf`.

The PDF is kept outside the public repository by default because it contains student details. No real data or credentials belong in the repository. The frontend demo password is deliberately public, not a production password. Do not treat GitHub as a Django hosting service.

# Step 5 — Demo registration and login

Frontend only: FR-01, FR-02, BR-14 and SC-01. No Django authentication, migration or API. The existing JSON contract v1.1 remains unchanged. The shared demo password is `Demo1234` for every account, including newly registered accounts. Never enter real passwords or personal details. Passwords and hashes are not persisted. Registration always creates a researcher, never an admin. Username and email are compared case-insensitively for uniqueness; usernames use 3–150 ASCII letters/digits or `_ . @ + -`. Email is checked for a basic valid format. This is a demo policy, not production password validation.

MockStore loads each collection lazily from static/data once, saves working records to localStorage (`articleStudy:v1:<collection>`), and keeps a separate last-ID counter. Only users is used by this step. The session stores only the numeric user ID in sessionStorage (`articleStudy:v1:sessionUserId`); each page reads current role and activity from the mock user list. Logout clears session state, not the mock data. Registration uses Web Locks if available to serialize writes across tabs; without Web Locks, concurrent editing is not guaranteed. Data is scoped to the same browser origin (use 127.0.0.1:8000 consistently). Client guards hide protected layout until checked, redirect unauthenticated visitors to login and wrong-role users to their own workspace. Django still serves the HTML; localStorage, static JSON and client guards are not security boundaries. The built-in `/admin/` is separate and not used.

## Manual acceptance tests

1. Open `/`, `/register/`, `/login/`; verify mobile navigation, no temporary preview links, and local Baby Blue style.
2. Open `/dashboard/` or `/management/` while signed out: redirect to login.
3. Register `test_reader` with `test_reader@example.com`, password `Demo1234` twice. Expect success message on login and a new researcher record. Try mismatched or wrong demo passwords, invalid email, duplicate username/email (including case changes); expect errors and no new record.
4. Log in using the new account and refresh; verify its username, researcher menu, and persistence. Visit `/management/` and expect redirection to dashboard. Sign out; direct workspace URL and Back must not restore authorized view.
5. Log in using `researcher_a`, `demo_admin`, `inactive_user` (all Demo1234), and a wrong password. Expect dashboard, management, rejection, rejection respectively. Admin visiting researcher URL is redirected to management.
6. Inspect DevTools Application storage: mock user records contain only id, username, email, role, is_active, created_at. Session storage holds only the numeric user ID while signed in. No passwords. Static users.json remains unchanged.
7. Optional reset: sign out, then in DevTools Console remove only `articleStudy:v1:users` and `articleStudy:v1:users:lastId` from localStorage (use at this step only; later related mock records may refer to registered users). Reload. Do not clear all origin storage unnecessarily.

Remaining pages are placeholders; their data and operations come in later steps. No extraction, PDF viewer, reports or actual authorization in this patch.

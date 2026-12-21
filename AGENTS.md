
## Documents (offer letters, certificates, recommendation letters)
- PDFs are made in the browser from HTML templates with `{{placeholder}}` fields (src/lib/documents); there is no PHP/Laravel server. Why: the app is a Vite SPA on Lovable Cloud.
- Layouts that carry a signature or company stamp live in the `document_templates` table, never in source code. Why: source ships to every visitor.
- Staff accounts are created by the `request-password-reset` function for emails an admin registered; public sign-up stays off.

# Current Tasks

- Make the uploaded ByteKenji_Internship_Offer_Letter.pdf the default offer letter layout.
- Fix admin sign-in for the first administrator on this remixed copy (no account existed in the new backend).
- Document module: templates, offer letters, certificates, recommendation letters (no QR), public verification, dashboard, Add Staff header button.
- Remix setup: DISCORD_WEBHOOK_URL and RESEND_API_KEY values need entering by the user.
- Finish replacing public-facing DrizzlAi branding with ByteKenji, including the supplied contact email.
- Add the uploaded ByteKenji logo and remove Director's Vision content and director references throughout the site.
- Update LinkedIn to the correct professional profile and improve homepage text legibility.
- Promote the six named management systems while retaining existing secondary services.
- Design and implement staff invitations with mandatory TOTP MFA and recovery codes before staff access.
- Build separate admin generators for offer letters and internship certificates with QR codes.
- Add a public internship-certificate verification page.
- Review security and privacy requirements: TLS, rate limits, encryption, consent, accessible policies, and data rights channels.
- Use https://www.linkedin.com/company/bytekenji/ for ByteKenji LinkedIn.
- Set arnavgarhwal@gmail.com as the initial site administrator.
- Staff accounts use email and access role only; do not create a profiles table.
- Generate documents under the issuer name ByteKenji; do not invent a street address.
- Do not add best-effort app rate limits; custom throttling waits for explicit approval.
- Prioritize admin sign-in, staff roles, and mandatory MFA before document pages and the public verification route.

# Privacy and Retention

Collect the minimum data needed to operate the service.
- Avoid account creation unless required.
- Do not collect Instagram credentials, MFA codes, session cookies, or recovery codes.
- Hash or pseudonymize IP addresses for rate limiting; rotate salts where appropriate.
- Avoid storing full search inputs longer than needed.
- Temporary job metadata: suggested default 24 hours, configurable.
- Temporary uploaded/processed media: suggested default 1 hour after completion, configurable.
- Delete expired assets via scheduled worker and verify deletion.
- Provide a contact route for privacy requests.
- Publish accurate disclosures for hosting, analytics, logs, cookies, and subprocessors.
- Never claim zero logs or complete anonymity unless independently substantiated.
- Obtain legal review for applicable privacy laws and platform terms.

# Jose Varela - Professional Portfolio

Personal portfolio built with Node.js, Express 5, EJS and Tailwind CSS 3. The site is designed as a bilingual (Spanish/English) professional profile focused on DevSecOps, infrastructure engineering, backend development and enterprise systems.

## Requirements

- Node.js 20.x
- npm compatible with the Node.js 20 release

## Local development

```bash
npm ci
npm run build
npm run dev
```

Open `http://localhost:3000`. Use the `ES / EN` control to switch language.

## Production

Suggested Render configuration:

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Runtime: Node.js 20.x

Configure the following environment variables only if the contact form should send email:

- `RESEND_API_KEY`: Resend API key; never commit this value
- `CONTACT_FROM`: authorized Resend sender address
- `CONTACT_TO`: contact form recipient address
- `NODE_ENV=production`

If mail variables are not configured, the contact form returns a controlled unavailable response and the public email/LinkedIn links remain available.

## Validation

```bash
node --check app.js
npm test
npm run build
```

The automated tests use Node's built-in test runner and validate shared layout structure, SEO metadata, contact-form safeguards, absence of hardcoded demo passwords, 404 handling and required public assets.

## Security notes

- Demo passwords are not published in this repository. Provide temporary demo access separately when required, and use accounts with restricted data and permissions.
- Contact-form throttling is process-local. For multiple instances, use a shared store or an edge-level rate limit at the hosting layer.
- Keep mail credentials in Render environment variables.
- Confidential enterprise projects are described at a high level without internal endpoints, addresses, credentials or implementation secrets.

## Language

Spanish is the default language. English is available through the language selector (`?lang=en`).

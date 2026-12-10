# Aira Health — Web + Android starter

Responsive React app and Android wrapper using Capacitor.

## Included
- Health dashboard, symptom assistant, profile setup, appointment request UI, medication tracker, records UI and health tools.
- Responsive layout, browser speech recognition where supported, local-session forms and Android wrapper configuration.
- Express API prototype in `server/` with `/api/chat` and `/api/health`.

## Run the website
Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Production build: `npm run build`.

## Android
Install Android Studio and Android SDK, then run:

```bash
npm install
npm run android:init
npm run android:sync
npm run android:open
```

## Backend
Copy `.env.example` to `.env`, set `OPENAI_API_KEY` on the server only, then run `npm run server`. Set `VITE_API_BASE_URL` to the API origin.

## Important
This is a functional UI starter, not a clinical product. Symptom intake is not a diagnosis. Appointment requests do not contact clinics. Medication reminders and document selection are local-only. Before launch, add authentication, consent, secure storage, authorization, audit logging, clinical safety review, privacy/legal review and clinic integrations. Do not use this starter for emergencies; contact local emergency services or a qualified clinician for urgent symptoms.

The API is a prototype, not a certified medical device. Never expose a Supabase service-role key in the browser.
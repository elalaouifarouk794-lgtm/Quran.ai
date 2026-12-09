# Tartil AI Pro

A runnable starter project with:
- Responsive Arabic-first AI chat UI
- Specialized assistant modes
- Gemini API integration through a server-side Node.js backend
- Browser speech-to-text and text-to-speech where supported

## Requirements
- Node.js 18 or newer
- A Gemini API key

## Run locally
1. Extract the ZIP.
2. Open a terminal in the project folder.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your Gemini API key in `.env`:
   `GEMINI_API_KEY=your_real_key`
6. Run `npm start`.
7. Open `http://localhost:3000`.

## Important
- Never put your Gemini API key in `public/` or commit `.env` to GitHub.
- The Quran mode is an educational assistant, not a verified Quran text database. Add a trusted Quran text/audio provider before publishing Quran verses or recitations.
- Authentication, cloud sync, subscriptions, payment processing, and production-grade real-time voice are not included in this starter.
- Browser speech recognition availability depends on the browser and device.

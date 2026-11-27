# FormPilot AI — Profile + AI PDF Import MVP (v0.2.0)

A Manifest V3 extension starter for Google Chrome and Microsoft Edge. The profile editor follows the supplied two-column layout and supports AI-assisted extraction from text-based PDF documents through a separately hosted backend.

## Extension features
- Full-page profile editor with basic information, Bangla name fields, present/permanent addresses, passport details, and four education records.
- PDF upload UI (maximum 15 MB) and AI extraction request to a configurable backend.
- Extracted values are previewed in editable fields; the user must press **Save Changes** to persist them.
- Profile saved locally with `chrome.storage.local`.
- Basic autofill on the configured Bangladesh PCC and Teletalk domains. The extension never submits an application.
- JSON profile export and local profile deletion.

## Install extension
1. Unzip this project.
2. Open `chrome://extensions` (Chrome) or `edge://extensions` (Edge).
3. Enable **Developer mode**.
4. Click **Load unpacked** and select the `formpilot-ai` folder containing `manifest.json`.
5. Click the extension icon and choose **Open Profile Workspace**.

## Enable AI PDF extraction
The extension intentionally does not contain an AI API key. Run the backend yourself or deploy it to a trusted HTTPS server.

1. Install Node.js 18 or later on your server/computer.
2. Open a terminal in the `server` folder and run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `OPENAI_API_KEY`, `OPENAI_MODEL` (default `gpt-4o-mini`), and a long random `FORMPILOT_ACCESS_TOKEN` in `.env`.
5. Run `npm start`.
6. In the extension, open **AI Server Settings** and enter the server URL (for local testing: `http://localhost:8787`) and the same access token.
7. Upload a text-based PDF and click **Extract with AI**. Check the extracted fields and click **Save Changes**.

The backend reads PDF text and sends that text to the OpenAI API. The OpenAI key remains on the server. Do not deploy a public server without HTTPS, a strong token, access controls, logging controls, and a privacy notice.

## Important limitations
- Current PDF extraction supports text-based PDFs. Scanned/image-only PDFs need an OCR service; the backend returns a clear error instead of guessing.
- The AI may misread a document. Names, dates, NID/passport numbers, addresses and education records must be checked against the original before saving or submitting.
- PDF contents are transmitted to the AI backend and then to the configured AI provider for extraction. Use only with the applicant's permission and an appropriate privacy/legal basis. Do not upload documents you are not authorized to process.
- AI extraction is not enabled until you configure and run a backend. The extension UI alone does not provide a hosted AI service.
- The generic autofill matcher is an early prototype. Site-specific field mapping and live testing are still required; government websites can change their forms.
- No automatic submission, payment, Google login, cloud sync, or credit system is included in this MVP.

## Suggested next production tasks
1. OCR for scanned PDFs and passport images.
2. Dedicated field maps and test fixtures for PCC and each Teletalk form.
3. Consent flow, encryption, retention/deletion controls, audit logging, and secure authentication.
4. Google sign-in, credit ledger, payment integration and admin portal.
5. Accessibility, security review, privacy policy, and Chrome/Edge store compliance.

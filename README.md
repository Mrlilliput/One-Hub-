# ONE HUB AI — starter project

A responsive AI workspace starter built with FastAPI + HTML/CSS/JavaScript.

## Included
- Responsive chat interface
- FastAPI backend
- Optional Gemini API connection (server-side key only)
- Demo mode when no key is configured
- Browser speech-to-text (where supported)
- Text-to-speech support check
- TXT / MD / CSV text attachment
- Basic chat history during the current browser session

## Run locally
1. Install Python 3.10 or newer.
2. Open a terminal in this folder.
3. Create a virtual environment (recommended).
4. Run `pip install -r requirements.txt`
5. Copy `.env.example` to `.env` and add a Gemini API key if you have one.
6. Set the environment variable before starting the server:
   - Windows PowerShell: `$env:GEMINI_API_KEY="your_key"`
   - macOS/Linux: `export GEMINI_API_KEY="your_key"`
7. Run `uvicorn app.main:app --reload`
8. Open http://127.0.0.1:8000

Without a key, the website runs in demo mode; it does not pretend to be a fully connected AI model.

## Deploy free (prototype)
- Push this folder to a GitHub repository.
- In Render, create a new Web Service and connect the repository.
- Render can detect `render.yaml`; choose the Free instance.
- Add `GEMINI_API_KEY` under the service's Environment settings if you have a key.
- Deploy. First request after inactivity may take time because free instances sleep.

Official deployment notes: https://render.com/docs/free

## Security
- Never put API keys in `app/static/` or frontend JavaScript.
- Do not commit `.env`.
- Add authentication, rate limits, persistent storage, and abuse protection before opening the service to the public.

## Current limitations
Image generation, video generation, PDF parsing, accounts, cloud-saved conversations, and long-term memory are not connected in this starter. These require separate providers/services and should be added as distinct, tested modules. Free quotas and provider terms can change.

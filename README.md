# GOON AI

A responsive AI assistant website with a chat interface, conversation history, local preferences, copy buttons, mobile layout, and optional image attachments (vision-capable models/providers only).

## Deploy from a phone

See [PHONE-DEPLOY.md](PHONE-DEPLOY.md). The included `render.yaml` lets Render deploy this Node.js website from a GitHub repository.

## Run locally

Requires Node.js 18 or newer.

```bash
npm start
```

Open http://localhost:3000.

## Connect the AI

Set these environment variables in your hosting provider:

- `AI_API_KEY` — your provider API key (keep it secret)
- `AI_API_BASE` — defaults to `https://api.openai.com/v1`
- `AI_MODEL` — defaults to `gpt-4.1-mini`
- `PORT` — defaults to `3000`

The server uses an OpenAI-compatible Chat Completions endpoint. A provider/model that supports image input is required for image analysis.

## Notes

- Chat history and preferences are stored in the current browser using localStorage.
- Clear history from the sidebar to remove saved chats on that browser.
- No API key is included. API usage may incur charges with your provider.

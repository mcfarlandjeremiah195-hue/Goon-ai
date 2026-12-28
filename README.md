# GOON AI — Groq Free Provider

GOON AI is a mobile-friendly AI chat website. This build is configured to use Groq's OpenAI-compatible API with `openai/gpt-oss-120b`.

## Configure the free provider

1. Create/sign in to a Groq account: https://console.groq.com/
2. Create an API key: https://console.groq.com/keys
3. In Render, open the `goon-ai` service → Environment.
4. Set `AI_API_KEY` to the new Groq key. Do not put the key in GitHub or browser code.
5. Set `AI_API_BASE` to `https://api.groq.com/openai/v1`.
6. Set `AI_MODEL` to `openai/gpt-oss-120b`.
7. Save changes and redeploy.

The free Groq plan has rate limits; availability and exact limits can change. Check https://console.groq.com/docs/rate-limits. This model is text-only in this app; image uploads are not supported by this selected model.

## Deploy

Render reads `render.yaml` from the repository root. Push the project files to GitHub, then use Render's Manual Sync/Deploy if needed.

## Run locally

Requires Node.js 18 or newer:

```bash
npm start
```

Open http://localhost:3000.

# Phone setup — switch GOON AI to Groq Free

1. Open https://console.groq.com/ and sign up/sign in.
2. Open https://console.groq.com/keys and create a key. Copy it once and keep it private.
3. Open https://dashboard.render.com/ → `goon-ai` → Environment.
4. Set `AI_API_KEY` to your Groq key (replace the old OpenAI key).
5. Set `AI_API_BASE` to `https://api.groq.com/openai/v1`.
6. Set `AI_MODEL` to `openai/gpt-oss-120b`.
7. Save changes and wait for Render to redeploy.
8. Open your GOON AI website and send a test message.

Do not paste the key into chat, GitHub, README files, or screenshots. The Groq Free plan has rate limits and can change. The configured model is text-only in this app.

# Publish GOON AI from your phone (no PC needed)

This project includes `render.yaml` for Render Blueprint deployment.

## 1. Upload the project to GitHub
1. Sign in at https://github.com in Chrome.
2. Create a new repository named `goon-ai`.
3. Extract `goon-ai-website.zip` using your phone's Files app.
4. Open the new repository on GitHub, choose Add file > Upload files, and upload the contents of the `goon-ai` folder (including `render.yaml`, `server.js`, `package.json`, and the `public` folder).
5. Commit the upload to the `main` branch.

## 2. Deploy on Render
1. Open https://render.com and sign in.
2. Choose New > Blueprint.
3. Connect GitHub and select your `goon-ai` repository.
4. Render reads `render.yaml`. Review and create the service.
5. In the service's Environment settings, add `AI_API_KEY` with an API key from your AI provider. Keep this key secret; never put it in public GitHub files or browser code.
6. Save changes and deploy. Wait until the service says Live.
7. Open the `onrender.com` URL shown in the service dashboard in Chrome on your phone.

## Notes
- The API key is not included. AI provider usage may cost money.
- Render's free web services can sleep after 15 minutes of inactivity and may take around a minute to wake up.
- The app's chat history is saved locally in the browser on that device only.
- GitHub Pages cannot run this app's Node.js backend. It only hosts static files.

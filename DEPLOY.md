# Run locally
    npm install
    npm run dev        # http://localhost:5173

# Deploy on Render (free)
1. Push this folder to a GitHub repo.
2. render.com > New > Blueprint > choose the repo.
3. DATABASE_URL: paste a Postgres connection string (e.g. from neon.tech).
   Leave it empty for a quick demo, but saved data is then lost on restart.
4. Deploy and open the URL.

Do not use static-only hosting: the backend must run.

# What is saved
Projects and approval status, saved items, applications, growth checklist, campus briefs, button actions.
Visitors browse freely. Saving needs an account. Admin is the ADMIN_EMAIL / ADMIN_PASSWORD account. Ask Up gives preset answers.

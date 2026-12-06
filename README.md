# Copilot Studio Agent Reviewer

Learners describe their agent in a guided form (working flow, tools, topics or skills, flows or workflows, settings, tests). An LLM scores it out of 100, gives PASS / NEEDS WORK / FAIL, lists fixes, and returns a corrected step-by-step flow plus improved instructions and skills.
The verdict is computed in code: FAIL if any critical blocker or score < 50, NEEDS WORK below 75, else PASS.

## Run locally (VS Code terminal)
Needs Node 20+. No `npm install` required.
```
cp .env.example .env      # Windows: copy .env.example .env   then fill in your key
npm run dev               # open http://localhost:3000
```
Optional: `npx vercel dev` also works and mimics Vercel exactly.

## Deploy: GitHub -> Vercel (no changes needed)
1. Push this folder to a GitHub repo.
2. Vercel > Add New Project > import the repo. Framework Preset: **Other**. Leave build settings empty.
3. Add the environment variables from `.env.example` (at least `PROVIDER`, the key for it, `ACCESS_CODE`), then Deploy.
`public/` is served as the site and `api/review.js` becomes the serverless function (`vercel.json` sets a 60 s timeout).

## Customise
Scoring rubric and Copilot Studio facts: top of `api/review.js` (`CATS`, `SYSTEM`). Form fields: `SEC` at the top of the script in `public/index.html`.
Do not paste confidential data unless your company allows the chosen provider.

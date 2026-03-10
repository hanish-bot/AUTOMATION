# AI SDLC Autopilot 🤖

Full software development lifecycle — powered by AI. Zero humans required.

## Features
- 📋 Requirements Document (PRD)
- 💰 Cost & Time Estimation
- 🏗️ System Architecture Design
- 💻 Code Generation
- 🧪 QA Testing Strategy
- 🔒 Security Audit
- 🚀 Deployment Setup
- ⚙️ Maintenance Plan

## Deploy on Vercel (5 minutes)

### Step 1 — GitHub pe push karo
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/ai-sdlc.git
git push -u origin main
```

### Step 2 — Vercel pe deploy karo
1. [vercel.com](https://vercel.com) pe jao
2. "New Project" → apna GitHub repo select karo
3. Environment Variables mein add karo:
   - `ANTHROPIC_API_KEY` = your key from console.anthropic.com
4. "Deploy" dabao ✅

### Local Development
```bash
cp .env.example .env.local
# .env.local mein apni ANTHROPIC_API_KEY daalo

npm install
npm run dev
# http://localhost:3000 pe open karo
```

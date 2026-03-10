import { NextRequest, NextResponse } from "next/server";

const PROMPTS: Record<string, (r: string) => string> = {
  requirement: (req) => `You are an expert AI Project Manager. Analyze this client requirement and produce a complete PRD.

CLIENT REQUIREMENT: "${req}"

## 1. PROJECT OVERVIEW (name, description, problem, success metrics)
## 2. STAKEHOLDERS (primary, secondary, admin)
## 3. FUNCTIONAL REQUIREMENTS (FR-001 format, minimum 10 items)
## 4. NON-FUNCTIONAL REQUIREMENTS (performance, security, scalability, uptime)
## 5. USER STORIES (6-8 with acceptance criteria)
## 6. OUT OF SCOPE (5 explicit exclusions)
## 7. ASSUMPTIONS & DEPENDENCIES

Be specific, professional, and thorough.`,

  estimation: (req) => `You are a senior project estimator. Provide detailed cost and time estimate.

PROJECT: "${req}"

## 1. EFFORT BREAKDOWN (table: Module | Frontend hrs | Backend hrs | DB hrs | QA hrs | Total)
## 2. TIMELINE (total weeks, sprint breakdown, milestones from today March 2026)
## 3. COST IN INR (Senior Dev=2000/hr, Mid Dev=1200/hr, QA=800/hr — dev cost, testing, infra, total fixed)
## 4. RISK BUFFER (technical %, scope creep %, final recommended price)
## 5. PRICING OPTIONS (MVP / Full / Enterprise with SLA)`,

  architecture: (req) => `You are a Principal Software Architect. Design complete technical architecture.

PROJECT: "${req}"

## 1. SYSTEM ARCHITECTURE (pattern, ASCII diagram, component flow)
## 2. TECH STACK (frontend, backend, DB, auth, storage, email, payments, hosting — each with reasoning)
## 3. DATABASE SCHEMA (all tables, columns, types, keys, indexes)
## 4. API DESIGN (table: Method | Endpoint | Auth | Description | Request | Response)
## 5. FOLDER STRUCTURE (complete directory tree with comments)
## 6. SCALABILITY (100 → 10k → 100k users plan)
## 7. SECURITY ARCHITECTURE (auth flow, encryption, API security)`,

  development: (req) => `You are a Senior Full Stack Developer. Write production-grade code.

PROJECT: "${req}"

## 1. DEVELOPMENT PHASES (Foundation → Core → Advanced → Polish)
## 2. CORE CODE:
   a) package.json with all dependencies
   b) Complete Prisma/DB schema
   c) Auth system (register, login, JWT)
   d) 3 main API endpoints with Zod validation + error handling
   e) Main dashboard React component
## 3. CODING STANDARDS (error handling, logging, code review checklist)
## 4. GIT WORKFLOW (branch naming, commit format, PR template)`,

  testing: (req) => `You are a Senior QA Engineer. Create complete testing strategy + actual test code.

PROJECT: "${req}"

## 1. TESTING STRATEGY (pyramid, coverage targets, tools)
## 2. UNIT TESTS — write actual Jest test code for auth + business logic
## 3. INTEGRATION TESTS — supertest API tests for all endpoints
## 4. E2E TESTS — complete Playwright scripts for critical flows
## 5. SECURITY TESTS (SQL injection, XSS, IDOR, auth bypass)
## 6. PERFORMANCE TESTS (k6 load test script + acceptance criteria)
## 7. CI CONFIG — GitHub Actions YAML for automated testing`,

  security: (req) => `You are a Senior Security Engineer. Complete security audit.

PROJECT: "${req}"

## 1. THREAT MODEL (assets, attackers, vectors, risk ratings)
## 2. OWASP TOP 10 (each: applicable? mitigation? code required?)
## 3. SECURITY CODE (bcrypt, JWT refresh, rate limiting, Helmet.js, CORS, sanitization)
## 4. INFRASTRUCTURE SECURITY (env vars, DB config, HTTPS, secrets)
## 5. SECURITY HEADERS (exact HTTP headers with values)
## 6. INCIDENT RESPONSE (detection, containment, recovery, communication)
## 7. COMPLIANCE (GDPR, data retention, user deletion)`,

  deployment: (req) => `You are a Senior DevOps Engineer. Complete deployment setup.

PROJECT: "${req}"

## 1. INFRASTRUCTURE (hosting, local/dev/staging/prod environments)
## 2. GITHUB ACTIONS — write complete YAML for:
   - PR checks (lint, typecheck, tests, security)
   - Staging deploy with integration tests
   - Production blue-green deploy with auto-rollback
## 3. DOCKER (multi-stage Dockerfile, docker-compose.yml, .dockerignore)
## 4. ENV CONFIG (complete .env.example categorized)
## 5. MONITORING (Sentry, uptime, alerts, runbooks)
## 6. DEPLOYMENT RUNBOOK (first deploy, routine, hotfix, rollback)`,

  maintenance: (req) => `You are a Senior SRE. Complete maintenance and operations plan.

PROJECT: "${req}"

## 1. MAINTENANCE SCHEDULE (monthly/quarterly/annual tasks table)
## 2. MONITORING (system, app, business, security metrics)
## 3. INCIDENT RUNBOOKS (app down, DB slow, high CPU, security alert, payment failing)
## 4. BACKUP & RECOVERY (schedule, retention, DR, RTO/RPO)
## 5. DEPENDENCY UPDATES (security patches, major upgrades, testing)
## 6. CLIENT SLA (uptime guarantee, response times by severity, escalation)
## 7. COST MONITORING (monthly review, optimization, budget alerts)`,
};

export async function POST(req: NextRequest) {
  try {
    const { phaseId, requirement } = await req.json();

    if (!phaseId || !requirement) {
      return NextResponse.json({ error: "Missing phaseId or requirement" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "ANTHROPIC_API_KEY not set in environment variables" }, { status: 500 });
    }

    const promptFn = PROMPTS[phaseId];
    if (!promptFn) {
      return NextResponse.json({ error: "Invalid phaseId" }, { status: 400 });
    }

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 4096,
        system: "You are an expert AI that produces detailed, professional software development documents. Always be specific, thorough, and practical. Use real numbers, real code, and actionable recommendations. Never use placeholder text.",
        messages: [{ role: "user", content: promptFn(requirement) }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error?.message || "API error" }, { status: response.status });
    }

    const text = data.content?.[0]?.text || "";
    return NextResponse.json({ result: text });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

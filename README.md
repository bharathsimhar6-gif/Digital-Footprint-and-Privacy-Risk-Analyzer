# Digital Footprint and Privacy Risk Analyzer

> **Your Digital Identity. Your Privacy. Your Control.**

A full-stack cybersecurity web application for evaluating digital exposure, auditing social media privacy settings, estimating password strength locally, and generating exportable privacy risk reports.

## Features

- **Landing Page & Auth**: Dark SOC / glassmorphism UI with light/dark theme toggle, registration, login, simulated local password recovery, and a one-click demo analyst profile (`demo@sentinelid.sec` / `Sentinel@2026!`).
- **User Dashboard**: Animated 0–100 Privacy Score gauge, Risk Overview cards, Recharts Doughnut & Bar risk charts, Risk Heatmap, and filterable Recent Activity.
- **Digital Footprint Scanner**: Consent-gated, multi-stage animated simulated footprint analyzer (no unauthorized external scraping; emails masked on save).
- **Privacy Risk Analysis**: Interactive 7-category privacy & password hygiene assessment.
- **Social Media Privacy Analysis**: Per-platform visibility controls and persisted privacy checklists for Instagram, Facebook, LinkedIn, X (Twitter), and Other Platforms.
- **Password Security Checker**: 100% client-side local strength & entropy estimator (never transmits or stores passwords) plus 2FA status management.
- **Security Recommendations**: Prioritized hardening checklist with expandable steps that dynamically updates your score.
- **Privacy Reports**: PDF export (`jspdf`), print-ready layout, and privacy-protected redacted share links.

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Lucide React, jsPDF
- **Backend**: Node.js, Express, built-in `node:sqlite`, `crypto.scrypt` password hashing, HMAC-SHA256 `httpOnly` session tokens

## Getting Started

```bash
npm install
npm run dev
```

- Frontend: `http://localhost:5173`
- API Server: `http://localhost:5000`

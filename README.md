# Website Uptime & Content Change Monitor

A micro SaaS application that monitors website uptime and content changes.

## Features
- ✅ Monitor website uptime (HTTP status)
- 🔔 Email/WhatsApp alerts for downtime & content changes
- 📊 Simple dashboard to view all monitors
- 🔐 User authentication with Auth0
- 💰 Free to start, Stripe integration ready

## Tech Stack
- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Cloudflare Workers + D1 Database
- **Auth**: Auth0
- **Hosting**: Cloudflare Pages + Workers
- **Monitoring**: GitHub Actions + Automated health checks

## Security
- 🔐 Auth0 authentication & authorization
- 🔒 Environment variables for sensitive data
- ✅ Automated security updates via Dependabot
- 🛡️ Daily health checks with auto-healing alerts
- 📧 Secure notifications via GitHub Issues

## Quick Start

1. Clone this repository
2. Setup backend: `cd backend && npm install`
3. Setup frontend: `cd frontend && npm install` 
4. Run development: `npm run dev` from root

## One-Click Deployment

### Frontend (Cloudflare Pages)
[![Deploy to Cloudflare Pages](https://deploy.workers.cloudflare.com/button)](https://dash.cloudflare.com/?to=/:account/pages)

### Backend (Cloudflare Workers)
```bash
cd backend && npm run deploy
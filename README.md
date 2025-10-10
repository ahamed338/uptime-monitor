# README.md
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
- **Backend**: Cloudflare Workers + D1 Database + Queues
- **Auth**: Auth0
- **Hosting**: Cloudflare Pages + Workers

## Quick Start

1. Clone this repository
2. Setup backend: `cd backend && npm install`
3. Setup frontend: `cd frontend && npm install`
4. Run development: `npm run dev` from root

## Deployment
See [DEPLOYMENT.md](DEPLOYMENT.md) for detailed deployment instructions.
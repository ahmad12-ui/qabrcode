# QabrCode — قبر کوڈ

> **Eternal Remembrance Through Dignified Technology**

QabrCode is a respectful, modern digital grave registry platform for Muslim graveyards — targeted at Pakistan and the wider Muslim world. Families and administrators create permanent digital records linked to durable, weatherproof QR codes placed on graves.

---

## Table of Contents
1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Database Schema (Mermaid)](#database-schema)
5. [Quick Start](#quick-start)
6. [Environment Variables](#environment-variables)
7. [API Reference](#api-reference)
8. [Features](#features)
9. [Deployment](#deployment)
10. [Roadmap & Scalability](#roadmap--scalability)

---

## Overview

**Core Purpose:** Preserve names, memories, duas, and location of the deceased while honoring Islamic values of dignity, privacy, and sadaqah jariyah.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, TypeScript, Tailwind CSS v4 |
| **State** | TanStack Query v5, Zustand |
| **Routing** | React Router v7 |
| **Backend** | Node.js 22 LTS, Express.js, TypeScript |
| **Database** | MongoDB 8 (Mongoose v8) |
| **Cache** | Redis 7 |
| **Auth** | JWT + httpOnly cookies + Argon2id |
| **Media** | Cloudinary / AWS S3 |
| **Email** | Nodemailer (SMTP) |
| **AI** | Anthropic Claude / OpenAI GPT-4o |
| **Maps** | Leaflet + OpenStreetMap |
| **QR** | `qrcode` library (H error correction = 30%) |
| **Monorepo** | Turborepo |
| **Containers** | Docker + Docker Compose |
| **Validation** | Zod (shared frontend/backend schemas) |

---

## Project Structure

```
qabrcode/
├── apps/
│   ├── api/                     # Express backend
│   │   └── src/
│   │       ├── config/          # env, database, redis, logger
│   │       ├── controllers/     # HTTP handlers
│   │       ├── middleware/      # auth, validation, rate-limit, errors
│   │       ├── models/          # Mongoose schemas + indexes
│   │       ├── routes/          # Express routers
│   │       ├── services/        # Business logic (auth, grave, QR, AI, email)
│   │       └── server.ts        # Entry point
│   └── web/                     # React frontend
│       └── src/
│           ├── components/      # UI components (grave, dua, qr, layout, map)
│           ├── hooks/           # TanStack Query hooks + auth hooks
│           ├── lib/             # axios client, utilities
│           ├── pages/           # Route-level pages
│           ├── store/           # Zustand (auth store)
│           └── styles/          # Global CSS + design tokens
├── packages/
│   └── shared/                  # Shared types, Zod schemas, constants, utils
├── docker/                      # Docker init scripts, nginx proxy config
├── docker-compose.yml           # Development stack
├── docker-compose.prod.yml      # Production stack
├── turbo.json                   # Turborepo pipeline
└── .env.example                 # Environment template
```

---

## Database Schema

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string email UK
        string name
        enum role "family|admin|visitor|superadmin"
        boolean isEmailVerified
        boolean isGoogleAuth
        string phone
        enum preferredLanguage "en|ur"
        ObjectId[] gravesManaged FK
        date lastLoginAt
    }

    GRAVE {
        ObjectId _id PK
        string shortCode UK
        string qrCodeUrl
        number qrScanCount
        string fullName
        string fullNameUrdu
        object dateOfBirth
        object dateOfDeath
        number ageAtDeath
        ObjectId graveyardId FK
        GeoJSON location
        array photos
        array familyMembers
        enum privacy "public|family_only|private"
        enum status "active|pending_verification|archived"
        string biography
        number totalDonations
        string dataHash
        ObjectId registeredBy FK
    }

    GRAVEYARD {
        ObjectId _id PK
        string name
        string city
        string province
        GeoJSON location
        number registeredGraves
        ObjectId[] adminIds FK
        boolean isVerified
    }

    DONATION {
        ObjectId _id PK
        ObjectId graveId FK
        number amount
        string currency
        enum donationType "sadaqah|lillah|zakat|other"
        enum status "pending|completed|failed"
        boolean isAnonymous
    }

    TIME_CAPSULE {
        ObjectId _id PK
        ObjectId graveId FK
        ObjectId authorId FK
        string message
        date scheduledFor
        boolean isDelivered
        string[] recipients
    }

    QR_SCAN {
        ObjectId _id PK
        ObjectId graveId FK
        string country
        string city
        boolean isFirstScan
        date scannedAt
    }

    BLOCKCHAIN_RECORD {
        ObjectId _id PK
        ObjectId graveId FK
        string dataHash
        string transactionHash
        boolean isVerified
    }

    USER ||--o{ GRAVE : "registers"
    USER ||--o{ GRAVEYARD : "administers"
    GRAVEYARD ||--o{ GRAVE : "contains"
    GRAVE ||--o{ DONATION : "receives"
    GRAVE ||--o{ TIME_CAPSULE : "has"
    GRAVE ||--o{ QR_SCAN : "tracks"
    GRAVE ||--o| BLOCKCHAIN_RECORD : "hashed_in"
```

---

## Quick Start

### Prerequisites
- Node.js >= 20, npm >= 10
- Docker + Docker Compose

### 1. Clone and Install

```bash
git clone https://github.com/your-org/qabrcode.git
cd qabrcode
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
# Minimum required: MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
```

### 3. Start with Docker

```bash
# Start MongoDB + Redis
docker-compose up -d mongodb redis

# Start full dev stack (API + Web hot-reload)
npm run dev
```

- API:  http://localhost:5000
- Web:  http://localhost:3000
- Health check: http://localhost:5000/health

### 4. Register your first grave

```bash
# 1. Create account
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234","name":"Test User"}'

# 2. Register a grave (use the token from step 1)
curl -X POST http://localhost:5000/api/v1/graves \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "Muhammad Ibrahim",
    "dateOfDeath": {"gregorian":{"day":1,"month":1,"year":2020},"isApproximate":false},
    "graveyardId": "GRAVEYARD_ID",
    "location": {"type":"Point","coordinates":[72.99,33.69]},
    "privacy": "public"
  }'
```

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGO_URI` | ✅ | MongoDB connection string |
| `REDIS_URL` | ✅ | Redis connection URL |
| `JWT_ACCESS_SECRET` | ✅ | Min 32 chars, random |
| `JWT_REFRESH_SECRET` | ✅ | Min 32 chars, random |
| `CLOUDINARY_CLOUD_NAME` | ⚡ | Photo/QR uploads |
| `CLOUDINARY_API_KEY` | ⚡ | Cloudinary key |
| `CLOUDINARY_API_SECRET` | ⚡ | Cloudinary secret |
| `ANTHROPIC_API_KEY` | ⚡ | AI biography generation |
| `GOOGLE_CLIENT_ID` | ⚡ | Google OAuth |
| `SMTP_HOST` | ⚡ | Email SMTP |
| `SMTP_USER` | ⚡ | SMTP username |
| `SMTP_PASS` | ⚡ | SMTP password |
| `AI_PROVIDER` | — | `anthropic`, `openai`, `disabled` |
| `BLOCKCHAIN_ENABLED` | — | `true` / `false` |

Generate secrets: `openssl rand -base64 64`

---

## API Reference

**Base URL:** `http://localhost:5000/api/v1`

### Authentication Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | — | Register account |
| POST | `/auth/login` | — | Login |
| POST | `/auth/refresh` | Cookie | Refresh access token |
| POST | `/auth/logout` | Bearer | Logout |
| GET | `/auth/me` | Bearer | Current user profile |
| GET | `/auth/verify-email?token=` | — | Verify email |
| POST | `/auth/forgot-password` | — | Request reset link |
| POST | `/auth/reset-password` | — | Reset with token |
| PUT | `/auth/profile` | Bearer | Update profile |

### Grave Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/graves` | Bearer | Register grave |
| GET | `/graves/search` | Optional | Search with pagination |
| GET | `/graves/code/:shortCode` | Optional | Get by QR short code |
| GET | `/graves/scan/:shortCode` | Optional | QR scan entry point |
| GET | `/graves/nearby?lat&lng` | — | Nearby by GPS |
| GET | `/graves/:id` | Optional | Get by ID |
| PUT | `/graves/:id` | Bearer | Update |
| POST | `/graves/:id/family` | Bearer | Add family member |
| POST | `/graves/:id/photos` | Bearer | Upload photos |
| POST | `/graves/:id/qr/regenerate` | Bearer | Regenerate QR |
| GET | `/graves/:code/qr/download?format=png\|svg` | — | Download QR |
| POST | `/graves/:id/biography/generate` | Bearer | AI biography |
| GET | `/graves/:id/analytics` | Bearer | Scan analytics |

### Graveyard Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/graveyards` | — | List |
| POST | `/graveyards` | Bearer (admin) | Register |
| GET | `/graveyards/:id` | — | Details |
| PUT | `/graveyards/:id` | Bearer (admin) | Update |
| GET | `/graveyards/:id/graves` | Optional | Graves list |
| GET | `/graveyards/:id/stats` | — | Stats |
| GET | `/graveyards/nearby?lat&lng` | — | Nearby |

### Donation Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/donations` | Optional | Create donation |
| GET | `/donations/grave/:graveId` | — | List for grave |
| GET | `/donations/summary/:graveId` | — | Summary stats |
| POST | `/donations/webhook` | — | Stripe webhook |

### Standard Error Format

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

---

## Features

| Feature | Status |
|---------|--------|
| Email + password auth (Argon2id) | ✅ |
| JWT rotation (access + refresh) | ✅ |
| Account lockout protection | ✅ |
| Google OAuth | ✅ |
| Grave registration (Hijri + Gregorian) | ✅ |
| QR code generation (H error correction) | ✅ |
| Unique short URLs (/g/CODE) | ✅ |
| QR scan analytics | ✅ |
| Public grave profile page | ✅ |
| Family member management | ✅ |
| Privacy controls | ✅ |
| Photo upload + gallery | ✅ |
| Arabic dua section | ✅ |
| Surah audio recitation | ✅ |
| Sadaqah donation system | ✅ |
| AI biography generation | ✅ |
| Geospatial search (nearby) | ✅ |
| Full-text search | ✅ |
| Redis caching | ✅ |
| Rate limiting | ✅ |
| Email verification + reset | ✅ |
| Blockchain data hashing | ✅ |
| PWA + offline support | ✅ |
| RTL Urdu support | ✅ |
| Mobile-first responsive UI | ✅ |
| Docker + production Dockerfiles | ✅ |

---

## Deployment

### Docker Compose (VPS)

```bash
cp .env.example .env && nano .env
docker-compose -f docker-compose.prod.yml up -d --build
```

### Vercel + Railway

- Frontend (`apps/web`) → Vercel, build command: `cd apps/web && npm run build`
- Backend (`apps/api`) → Railway or Render
- Database → MongoDB Atlas
- Cache → Upstash Redis

### Production Checklist

- [ ] All secrets randomly generated (`openssl rand -base64 64`)
- [ ] `NODE_ENV=production`
- [ ] CORS origin = exact frontend domain
- [ ] Cloudinary configured
- [ ] SMTP configured
- [ ] MongoDB auth enabled
- [ ] Redis password set
- [ ] Health check: `GET /health` returns `{"status":"ok"}`

---

## Roadmap & Scalability

### Phase 2 (0–3 months)
- AR Grave Locator (WebXR + device GPS)
- Family Tree Visual (D3.js)
- Time Capsule delivery (BullMQ job queue)
- Bulk CSV import for admins
- JazzCash + EasyPaisa payment gateway
- Full Stripe integration

### Phase 3 (3–6 months)
- React Native mobile app
- Polygon blockchain anchoring
- Virtual Ziyarat (photo/video sharing)
- Push notification anniversary reminders
- AI photo restoration

### Phase 4 (6–12 months)
- International expansion (Saudi, Malaysia, UK)
- OpenAPI/Swagger docs
- NADRA death certificate integration
- Multi-currency donations

### Scaling Notes
- **API** is stateless — scale horizontally behind a load balancer
- **MongoDB** supports sharding on `graveyardId` for geo-partitioning
- **CDN** — Cloudinary for media, Cloudflare for static assets
- **Queue** — Add BullMQ for emails, time capsules, blockchain ops
- **Search** — Migrate to Atlas Search for fuzzy/phonetic Urdu name matching

---

*This project is a sadaqah jariyah — may it benefit families of the deceased and those who maintain their memories.*

**بارك الله فيكم**

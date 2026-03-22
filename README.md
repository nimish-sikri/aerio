# AERIO - AI-Powered Fitness Tracker

A production-grade microservices fitness tracking application with AI-powered recommendations using Google Gemini. Track workouts, get personalized insights, and monitor your progress — all in a modern, responsive UI.

## Demo

<video src="aerio-frontend/src/assets/aerio-demo.mp4" controls width="100%"></video>

> If the video doesn't render, [click here to download and watch](aerio-frontend/src/assets/aerio-demo.mp4)

---

## Architecture Overview

![AERIO Architecture](aerio-frontend/src/assets/aerio-architecture.png)

```
                        ┌──────────────────┐
                        │  React Frontend  │
                        │  (Vite + MUI v7) │
                        └────────┬─────────┘
                                 │ Bearer Token
                        ┌────────▼─────────┐
                        │   API Gateway    │
                        │ (Spring Cloud)   │
                        └──┬──────┬──────┬─┘
               ┌───────────┘      │      └───────────┐
               │                  │                   │
        ┌──────▼──────┐   ┌──────▼──────┐   ┌───────▼───────┐
        │ User Service │   │  Activity   │   │  AI Service   │
        │              │   │  Service    │   │               │
        └──────┬──────┘   └──┬───────┬──┘   └──┬────┬───┬──┘
               │              │       │         │    │   │
        ┌──────▼──────┐ ┌────▼────┐  │    ┌────▼──┐ │  ┌▼──────────┐
        │ PostgreSQL  │ │MongoDB  │  │    │MongoDB│ │  │  Google   │
        │ (User DB)   │ │(Act DB) │  │    │(AI DB)│ │  │  Gemini   │
        └─────────────┘ └─────────┘  │    └───────┘ │  └───────────┘
                                     │              │
                              ┌──────▼──────────────▼──┐
                              │   Apache Kafka          │
                              │   (activity-events)     │
                              └─────────────────────────┘
                                         │
               ┌─────────────────────────┼─────────────────────┐
               │                         │                     │
        ┌──────▼──────┐          ┌───────▼───────┐    ┌───────▼───────┐
        │   Keycloak  │          │ Eureka Server │    │ Config Server │
        │  (Auth/JWT) │          │  (Discovery)  │    │ (Centralized) │
        └─────────────┘          └───────────────┘    └───────────────┘
```

---

## Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Java 21** + Spring Boot 3.5.4 | Application framework |
| **Spring Cloud 2025.0.0** | Microservices infrastructure |
| Netflix Eureka | Service discovery |
| Spring Cloud Gateway | API Gateway + JWT validation |
| Spring Cloud Config | Centralized configuration |
| **Apache Kafka** | Async event-driven messaging |
| **PostgreSQL 16** | User data (ACID-compliant) |
| **MongoDB 7** | Activities & AI recommendations |
| **Keycloak 24** | OAuth2/OIDC authentication (PKCE) |
| **Google Gemini API** | AI-powered fitness recommendations |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** + Vite | SPA framework + build tool |
| **Material-UI v7** | UI component library |
| **Recharts** | Data visualization (AreaChart) |
| **Redux Toolkit** | State management |
| **Axios** | HTTP client |
| **React OAuth2 PKCE** | Authentication flow |

---

## Features

### Activity Management
- Log activities across **10 types**: Running, Walking, Cycling, Swimming, Weight Training, Yoga, HIIT, Cardio, Stretching, Other
- **Edit** and **Delete** activities with confirmation dialogs
- Activity-specific metrics: distance (km), laps, focus area, sets/reps
- Personal Best (PB) badges for calories and duration records

### AI-Powered Insights
- Personalized recommendations via **Google Gemini**
- Structured analysis: Overall Analysis, Improvements, Suggestions, Safety Guidelines
- 60-second timeout with retry for reliability
- Event-driven: Activity Service publishes to Kafka, AI Service consumes and generates insights asynchronously

### Dashboard
- Stats strip: total activities, calories burned, avg duration, activity types
- Activity cards with colored borders, pace calculation, PB badges
- **Weekly Activity Chart** (AreaChart) with:
  - Week-over-week comparison (calories & duration % change)
  - Peak day highlight
  - Custom tooltip with detailed breakdown

### Activity Detail Page
- Expandable AI analysis sections (accordions)
- Previous/Next activity navigation
- Additional metrics display (distance, laps, focus, sets/reps)
- Back to Dashboard link

### UX
- **Toast notifications** for all operations (create, edit, delete, AI ready, AI timeout)
- User profile popover (click name in navbar)
- About/info popover (click AERIO logo)
- Custom Keycloak login theme
- Responsive design with mobile FAB
- OAuth2 PKCE authentication with auto token refresh

---

## Prerequisites

- Java 21 JDK
- Node.js 18+ and npm
- Docker and Docker Compose
- Git
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

---

## Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/aerio.git
cd aerio
```

### 2. Start Infrastructure with Docker Compose

```bash
docker-compose up -d postgres mongodb zookeeper kafka keycloak
```

This starts PostgreSQL, MongoDB, Kafka (with Zookeeper), and Keycloak.

### 3. Configure Keycloak

1. Access Keycloak at http://localhost:8181
2. Login with `admin` / `admin`
3. Create a new realm named **`AERIO`**
4. Create a client:
   - Client ID: `oauth2-pkce-client`
   - Client Protocol: `openid-connect`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:5173/*`
   - Web Origins: `http://localhost:5173`
5. Create a user and set their password
6. *(Optional)* Enable user registration in Realm Settings > Login

### 4. Set Environment Variables

```bash
export GEMINI_API_KEY="your-api-key-here"
export GEMINI_API_URL="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
```

### 5. Start Backend Services

Start in this order (wait for each to be healthy before starting the next):

1. **Config Server** (Port 8888)
   ```bash
   cd configserver && ./mvnw spring-boot:run
   ```

2. **Eureka Server** (Port 8761)
   ```bash
   cd eurekaserver && ./mvnw spring-boot:run
   ```

3. **API Gateway** (Port 8080)
   ```bash
   cd gateway && ./mvnw spring-boot:run
   ```

4. **User Service** (Port 8081)
   ```bash
   cd userservice && ./mvnw spring-boot:run
   ```

5. **Activity Service** (Port 8082)
   ```bash
   cd activityservice && ./mvnw spring-boot:run
   ```

6. **AI Service** (Port 8083)
   ```bash
   cd aiservice && ./mvnw spring-boot:run
   ```

Verify all services are registered at http://localhost:8761.

### 6. Start Frontend

```bash
cd aerio-frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Alternative: Full Docker Compose

To run everything in Docker (all services + infrastructure):

```bash
# Set required env vars first
export GEMINI_API_KEY="your-key"
export GEMINI_API_URL="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

docker-compose up -d
```

---

## Service URLs

| Service | URL                   |
|---|-----------------------|
| Frontend | http://localhost:5173 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |
| Config Server | http://localhost:8888 |
| Keycloak Admin | http://localhost:8181 |
| Kafka Broker | http://localhost:9092 |

---

## Project Structure

```
aerio/
├── configserver/              # Centralized Configuration
│   └── src/main/resources/config/
│       ├── user-service.yml
│       ├── activity-service.yml
│       ├── ai-service.yml
│       └── api-gateway.yml
├── eurekaserver/              # Service Discovery (Eureka)
├── gateway/                   # API Gateway (Spring Cloud Gateway + OAuth2)
├── userservice/               # User Management (PostgreSQL)
├── activityservice/           # Activity Tracking (MongoDB + Kafka Producer)
├── aiservice/                 # AI Recommendations (MongoDB + Kafka Consumer + Gemini)
├── aerio-frontend/            # React Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ActivityDetail.jsx
│   │   │   ├── ActivityForm.jsx
│   │   │   ├── ActivityList.jsx
│   │   │   └── ActivityChart.jsx
│   │   ├── constants/
│   │   │   └── activityConfig.js
│   │   ├── context/
│   │   │   └── ToastContext.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── store/
│   │   │   ├── authSlice.js
│   │   │   └── store.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── authConfig.js
│   └── keycloak-themes/aerio/  # Custom Keycloak login theme
└── docker-compose.yml
```

---

## Authentication Flow

1. User clicks **"Continue to AERIO"** on the login page
2. Redirected to Keycloak for authentication (custom AERIO theme)
3. After login, redirected back with authorization code
4. Frontend exchanges code for tokens using **PKCE flow**
5. Token stored in Redux store and localStorage
6. All API requests include token in `Authorization: Bearer` header
7. API Gateway validates JWT with Keycloak before routing
8. Auto token refresh on expiry via `onRefreshTokenExpire`

---

## API Documentation

All endpoints are accessed through the API Gateway at `http://localhost:8080/api`.

All endpoints require a valid JWT token:
```
Authorization: Bearer <your-jwt-token>
```

### Activity Service

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/activities` | Create activity |
| `GET` | `/api/activities` | Get all user activities |
| `GET` | `/api/activities/{id}` | Get activity by ID |
| `PUT` | `/api/activities/{id}` | Update activity |
| `DELETE` | `/api/activities/{id}` | Delete activity |

**Activity Types:** `RUNNING`, `WALKING`, `CYCLING`, `SWIMMING`, `WEIGHT_TRAINING`, `YOGA`, `HIIT`, `CARDIO`, `STRETCHING`, `OTHER`

**Request body (POST/PUT):**
```json
{
  "type": "RUNNING",
  "duration": 30,
  "caloriesBurned": 300,
  "distance": 5.2,
  "additionalMetric": {
    "laps": 20,
    "focus": "RECOVERY",
    "sets": 3,
    "reps": 12
  }
}
```

### Recommendation Service

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/recommendations/user/{userId}` | Get all user recommendations |
| `GET` | `/api/recommendations/activity/{activityId}` | Get recommendation for activity |
| `DELETE` | `/api/recommendations/activity/{activityId}` | Delete recommendation |

### User Service

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/users/register` | Register user |
| `GET` | `/api/users/{userId}` | Get user profile |
| `GET` | `/api/users/{userId}/validate` | Validate user exists |

---

## Troubleshooting

| Issue | Fix |
|---|---|
| Services not registering with Eureka | Start Config Server and Eureka first; wait 30s for registration |
| Database connection errors | Verify PostgreSQL/MongoDB containers are running: `docker ps` |
| Keycloak authentication fails | Realm must be `AERIO`, client ID must be `oauth2-pkce-client`, check redirect URIs |
| Kafka connection refused | Ensure both Zookeeper and Kafka containers are healthy |
| Gemini API 429 (rate limit) | Free tier: 60 req/min. Check correct model in `GEMINI_API_URL` |
| AI recommendation stuck loading | Times out after 60s with retry button. Check AI Service logs and Kafka consumer |
| Frontend can't connect to backend | Verify Gateway is on port 8080, check CORS and browser console |
| Session expires too quickly | Increase SSO Session Idle/Max in Keycloak Realm Settings > Sessions |

---

## Health Checks

```bash
# Service health
curl http://localhost:8888/actuator/health   # Config Server
curl http://localhost:8761/actuator/health   # Eureka
curl http://localhost:8080/actuator/health   # Gateway
curl http://localhost:8081/actuator/health   # User Service
curl http://localhost:8082/actuator/health   # Activity Service
curl http://localhost:8083/actuator/health   # AI Service

# Eureka registered services
curl http://localhost:8761/eureka/apps
```

---

## Architecture Decision Records

| Decision | Choice | Rationale |
|---|---|---|
| Architecture | Microservices | Independent scaling, fault isolation, polyglot persistence |
| Service Mesh | Spring Cloud | Mature ecosystem, Eureka + Gateway + Config Server |
| User DB | PostgreSQL | ACID compliance, relational data, JPA support |
| Activity/AI DB | MongoDB | Flexible schema, JSON-native, document model fits activities |
| Messaging | Apache Kafka | High throughput, durable event log, decouples Activity → AI pipeline |
| Auth | Keycloak | Industry-standard OAuth2/OIDC, PKCE flow, user management built-in |
| AI | Google Gemini | Generous free tier, high-quality responses, simple REST API |
| Frontend | React + MUI v7 | Component ecosystem, responsive design, theme customization |
| State | Redux Toolkit | Auth state management, DevTools, async support |

---

## Author

**Nimish Sikri**

---

Built with Spring Boot, React, Apache Kafka, and Google Gemini.

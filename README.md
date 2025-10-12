# ChartFlow

> ChartFlow is a full-stack Excel-to-Gantt automation platform designed for seamless project visualization and collaboration. It combines a Spring Boot backend (with JWT-based authentication, Excel ingestion, and PostgreSQL persistence) with a modern React + Vite + Tailwind frontend, fully containerized and deployed on a cloud server with Caddy reverse proxy and TLS support. → Gantt automation for teams. Built with Spring Boot + React + PostgreSQL, and fully deployed to production for real-world use. → Gantt automation for teams. Built with Spring Boot + React + PostgreSQL, running locally without Docker for faster dev iteration.

![Java](https://img.shields.io/badge/Java-17+-red) ![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.x-brightgreen) ![React](https://img.shields.io/badge/React-19-blue) ![Vite](https://img.shields.io/badge/Vite-5+-purple) ![Tailwind](https://img.shields.io/badge/TailwindCSS-3.x-0ea5e9) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791)

---

## ✨ LIVE!

* [Live Demo](https://chartflow.izzettin.dev/)

## ✨ Features

* Excel ingestion (XLSX/CSV via Apache POI) → persist workbook metadata, sheet details & cell‑level data.
* Mapping parsed cells → GanttDTO (projects, tasks, dependencies, progress).
* Auth with JWT (cookie‑based) for secure login.
* React frontend (TSX, Tailwind) with Gantt chart renderers.
* Local dev friendly: backend, frontend, and db run separately.
* Export gantt Excell and PNG formats.

---

## 🧭 Project Structure

```
apps/
  chartflow/
    backend/                 # Spring Boot
    frontend/                # React 19 + Vite + Tailwind
    infra/                   # docker-compose, Caddyfile (only for deployment)
```

---

## 🏗️ Architecture

```
[ React 19 (Vite) ]
          │
          ▼
[ Spring Boot (JWT, Excel Parser) ]
          │
          ▼
[ PostgreSQL ]
```

---

## 🧰 Tech Stack

* **Backend:** Java 17+, Spring Boot 3.x, Spring Security, JPA, Apache POI
* **Frontend:** React 19, TypeScript, Tailwind, Vite
* **DB:** PostgreSQL 15+

---

## 🚀 Local Setup

### 1️⃣ Start PostgreSQL (Docker)

If you already have PostgreSQL locally, skip this step.

```bash
docker run --name chartflow-db \
  -e POSTGRES_DB=chartflow \
  -e POSTGRES_USER=chartflow \
  -e POSTGRES_PASSWORD=supersecret \
  -p 5432:5432 -d postgres:15
```

### 2️⃣ Run Backend (Spring Boot)

```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

**application-dev.yml:**

```yaml
spring:
  datasource:
    url: jdbc:postgresql://localhost:5432/chartflow
    username: chartflow
    password: supersecret
  jpa:
    hibernate:
      ddl-auto: update
  security:
    user:
      name: admin
      password: admin
security:
  jwt:
    secret: a-string-secret-at-least-256-bits-long
    expiration: 3600000
    issuer: ChartFlowApp
    cookie-name: AUTH
    cookie-secure: false
app:
  cors:
    allowed-origins:
      - http://localhost:5173
```

### 3️⃣ Run Frontend (React)

```bash
cd frontend
pnpm install
pnpm dev
```

Create `.env.local`:

```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

Then open: [http://localhost:5173](http://localhost:5173)

---

## 🔐 Authentication

* Login sets an HTTP-only JWT cookie (`AUTH`).
* Cookie security rules:

  * In **dev**, `JWT_COOKIE_SECURE=false` (allows HTTP).
  * In **prod**, must be `true` and use HTTPS.
* You can test JWT flow in browser → Application → Cookies → `AUTH`.

---

## ⚙️ Common Local Issues

| Problem                   | Fix                                                                                    |
| ------------------------- | -------------------------------------------------------------------------------------- |
| **DB connection refused** | Make sure PostgreSQL is running and URL = `jdbc:postgresql://localhost:5432/chartflow` |
| **CORS 403**              | Add frontend origin to `app.cors.allowed-origins` in `application-dev.yml`             |
| **JWT cookie missing**    | Disable `Secure` in dev (`cookie-secure: false`)                                       |

---

## 🧪 Testing

Backend uses JUnit + Spring Boot Test. Frontend uses Vitest + React Testing Library.

Run backend tests:

```bash
./mvnw test
```

Run frontend tests:

```bash
pnpm test
```

---

## 🗺️ Roadmap

* Add Flyway migrations
* Per-user projects & share links
* Jira API entegration



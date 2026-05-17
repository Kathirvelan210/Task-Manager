# TaskFlow — Full-Stack Task Management Application

A production-ready full-stack task management web application built with React + Spring Boot, featuring JWT authentication, real-time WebSocket updates, and a clean responsive UI.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Setup & Running Locally](#setup--running-locally)
- [Docker Deployment](#docker-deployment)
- [API Endpoints](#api-endpoints)
- [Database Schema](#database-schema)
- [Architecture](#architecture)
- [Future Improvements](#future-improvements)

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework & build tool |
| Tailwind CSS | Utility-first styling |
| React Router DOM v6 | Client-side routing |
| Axios | HTTP client with interceptors |
| React Hot Toast | Toast notifications |
| date-fns | Date formatting |
| @stomp/stompjs | WebSocket (STOMP protocol) |
| Context API + useReducer | State management |

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3.2 | REST API framework |
| Spring Security | Authentication & authorization |
| JWT (jjwt 0.12) | Token-based auth |
| Spring Data JPA | ORM / data access |
| Hibernate | JPA implementation |
| MySQL 8 | Relational database |
| Spring WebSocket (STOMP) | Real-time updates |
| Lombok | Boilerplate reduction |
| Bean Validation | Request validation |

---

## Features

### Authentication
- User registration with input validation
- JWT login (access token + refresh token)
- Automatic token refresh via Axios interceptor
- BCrypt password hashing
- Protected routes (frontend + backend)
- Role-based access (USER / ADMIN)

### Task Management
- Create, read, update, delete tasks
- Mark tasks as PENDING / IN_PROGRESS / COMPLETED
- Set priority: LOW / MEDIUM / HIGH
- Set due dates with overdue detection
- Search tasks by title or description
- Filter by status, priority, date range
- Sort by date, priority, title, due date
- Paginated task list (configurable page size)

### Dashboard
- Stats cards: total, pending, in-progress, completed, overdue
- Visual progress bar
- Recent tasks overview

### Real-Time (WebSocket)
- Live task updates pushed to authenticated user
- STOMP over SockJS for browser compatibility

### UI/UX
- Fully responsive (mobile-first)
- Dark / light mode with system preference detection
- Loading skeletons and animations
- Toast notifications for all actions
- Accessible form controls with validation feedback

---

## Project Structure

```
taskflow/
├── backend/                        # Spring Boot application
│   ├── src/main/java/com/taskflow/
│   │   ├── config/                 # Security, WebSocket configuration
│   │   ├── controller/             # REST controllers
│   │   ├── dto/
│   │   │   ├── request/            # Request DTOs
│   │   │   └── response/           # Response DTOs
│   │   ├── entity/                 # JPA entities (User, Task)
│   │   ├── exception/              # Custom exceptions + global handler
│   │   ├── repository/             # Spring Data JPA repositories
│   │   ├── security/jwt/           # JWT utilities + auth filter
│   │   └── service/impl/           # Business logic services
│   ├── src/main/resources/
│   │   └── application.properties
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                       # React application
│   ├── src/
│   │   ├── components/
│   │   │   ├── auth/               # Auth-related components
│   │   │   ├── common/             # Shared components (LoadingScreen)
│   │   │   ├── layout/             # AppLayout, Sidebar, Navbar
│   │   │   └── tasks/              # TaskCard, TaskModal, TaskFilters
│   │   ├── context/                # AuthContext, TaskContext, ThemeContext
│   │   ├── pages/                  # LoginPage, RegisterPage, DashboardPage, TasksPage, ProfilePage
│   │   ├── services/               # api.js (Axios instance + API calls)
│   │   ├── App.jsx                 # Routes & providers
│   │   ├── main.jsx                # Entry point
│   │   └── index.css               # Tailwind + custom styles
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── package.json
│
├── docs/
│   └── schema.sql                  # MySQL schema + seed data
│
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 20+
- MySQL 8.0+ (or Docker)

---

## Setup & Running Locally

### 1. Clone the repository
```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

### 2. Set up MySQL database
```bash
mysql -u root -p < docs/schema.sql
```

Or create it manually:
```sql
CREATE DATABASE taskflow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 3. Configure backend
Edit `backend/src/main/resources/application.properties`:
```properties
spring.datasource.username=your_mysql_user
spring.datasource.password=your_mysql_password
```

Or set environment variables:
```bash
export DB_USERNAME=root
export DB_PASSWORD=yourpassword
export JWT_SECRET=your_64_char_hex_secret
```

### 4. Run the backend
```bash
cd backend
mvn spring-boot:run
```
Backend will start at **http://localhost:8080**

### 5. Run the frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```
Frontend will start at **http://localhost:5173**

---

## Docker Deployment

### Start all services with Docker Compose
```bash
docker-compose up --build -d
```

Services:
| Service | Port | URL |
|---|---|---|
| Frontend (Nginx) | 80 | http://localhost |
| Backend (Spring Boot) | 8080 | http://localhost:8080 |
| MySQL | 3306 | localhost:3306 |

### Stop services
```bash
docker-compose down
```

### Stop and remove volumes (reset DB)
```bash
docker-compose down -v
```

---

## API Endpoints

### Authentication  `POST /api/auth/...`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login, returns JWT | No |
| POST | `/api/auth/refresh` | Refresh access token | No |

**Register Request:**
```json
{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "secret123",
  "fullName": "John Doe"
}
```

**Login Request:**
```json
{ "email": "john@example.com", "password": "secret123" }
```

**Auth Response:**
```json
{
  "success": true,
  "data": {
    "accessToken": "eyJhbGciOi...",
    "refreshToken": "eyJhbGciOi...",
    "tokenType": "Bearer",
    "user": { "id": 1, "username": "johndoe", "email": "john@example.com", "role": "USER" }
  }
}
```

---

### Tasks  `GET|POST|PUT|PATCH|DELETE /api/tasks/...`
All task endpoints require `Authorization: Bearer <token>` header.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks (paginated, filterable) |
| GET | `/api/tasks/{id}` | Get single task |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| PATCH | `/api/tasks/{id}/status` | Update task status only |
| DELETE | `/api/tasks/{id}` | Delete task |
| GET | `/api/tasks/stats` | Dashboard statistics |

**GET /api/tasks — Query Parameters:**

| Param | Type | Description | Example |
|---|---|---|---|
| `status` | string | Filter by status | `PENDING`, `IN_PROGRESS`, `COMPLETED` |
| `priority` | string | Filter by priority | `LOW`, `MEDIUM`, `HIGH` |
| `search` | string | Full-text search on title/description | `meeting` |
| `dueDateFrom` | date | Filter from date | `2025-01-01` |
| `dueDateTo` | date | Filter to date | `2025-12-31` |
| `sortBy` | string | Sort field | `createdAt`, `dueDate`, `priority`, `title` |
| `sortDir` | string | Sort direction | `asc`, `desc` |
| `page` | int | Page number (0-indexed) | `0` |
| `size` | int | Page size (max 50) | `10` |

**Task Response:**
```json
{
  "id": 1,
  "title": "Finish project report",
  "description": "Complete all sections by Friday",
  "status": "IN_PROGRESS",
  "priority": "HIGH",
  "dueDate": "2025-06-01",
  "createdAt": "2025-05-15T10:00:00",
  "updatedAt": "2025-05-16T09:30:00"
}
```

**Dashboard Stats Response:**
```json
{
  "success": true,
  "data": {
    "total": 24,
    "pending": 8,
    "inProgress": 5,
    "completed": 11,
    "overdue": 2
  }
}
```

---

### User  `GET|PUT /api/users/...`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users/me` | Get current user profile |
| PUT | `/api/users/me` | Update profile (fullName) |

---

## Database Schema

### Entity-Relationship Diagram

```
┌─────────────────────────────────┐        ┌─────────────────────────────────────────┐
│             users               │        │                  tasks                  │
├─────────────────────────────────┤        ├─────────────────────────────────────────┤
│ PK  id          BIGINT          │───┐    │ PK  id          BIGINT                  │
│     username    VARCHAR(50) UQ  │   │    │ FK  user_id     BIGINT   NOT NULL        │
│     email       VARCHAR(100) UQ │   └───>│     title       VARCHAR(200) NOT NULL    │
│     password    VARCHAR(255)    │        │     description TEXT                     │
│     full_name   VARCHAR(100)    │        │     status      ENUM(PENDING,            │
│     role        ENUM(USER,ADMIN)│        │                      IN_PROGRESS,        │
│     enabled     TINYINT(1)      │        │                      COMPLETED)          │
│     created_at  DATETIME        │        │     priority    ENUM(LOW,MEDIUM,HIGH)    │
│     updated_at  DATETIME        │        │     due_date    DATE                     │
└─────────────────────────────────┘        │     created_at  DATETIME                 │
                                           │     updated_at  DATETIME                 │
                                           └─────────────────────────────────────────┘
                                            Relationship: users (1) ──< tasks (many)
                                            ON DELETE CASCADE
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                            │
│                                                                     │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                React Frontend (Vite + Tailwind)              │   │
│  │                                                              │   │
│  │  Pages: Login │ Register │ Dashboard │ Tasks │ Profile       │   │
│  │  Context: AuthContext │ TaskContext │ ThemeContext            │   │
│  │  Services: api.js (Axios) │ WebSocket (STOMP)                │   │
│  └──────────────────────────┬───────────────────────────────────┘   │
│                             │  HTTP/REST + WebSocket                │
└─────────────────────────────┼───────────────────────────────────────┘
                              │
                    ┌─────────▼──────────┐
                    │   Nginx (port 80)   │
                    │  Reverse Proxy /SPA │
                    └─────────┬──────────┘
                              │ /api/** proxy
                    ┌─────────▼──────────────────────────────────┐
                    │        Spring Boot Backend (port 8080)      │
                    │                                             │
                    │  ┌──────────────┐   ┌────────────────────┐ │
                    │  │  Controllers │   │  Security Layer    │ │
                    │  │  Auth, Task  │   │  JWT Filter        │ │
                    │  │  User        │   │  Spring Security   │ │
                    │  └──────┬───────┘   └────────────────────┘ │
                    │         │                                   │
                    │  ┌──────▼───────┐   ┌────────────────────┐ │
                    │  │   Services   │   │  WebSocket Broker  │ │
                    │  │  AuthService │   │  STOMP /ws         │ │
                    │  │  TaskService │   └────────────────────┘ │
                    │  └──────┬───────┘                          │
                    │         │                                   │
                    │  ┌──────▼───────┐                          │
                    │  │ Repositories │                          │
                    │  │ UserRepo     │                          │
                    │  │ TaskRepo     │                          │
                    │  └──────┬───────┘                          │
                    └─────────┼──────────────────────────────────┘
                              │ JPA / Hibernate
                    ┌─────────▼──────────┐
                    │   MySQL Database   │
                    │  users │ tasks     │
                    └────────────────────┘
```

---

## Future Improvements

1. **Task Categories / Labels** — Color-coded tags to group tasks by project or topic
2. **File Attachments** — Upload documents/images to tasks (S3 / MinIO storage)
3. **Team Collaboration** — Share tasks, assign to team members, role-based workspaces
4. **Email Notifications** — Due date reminders, mention alerts via SMTP
5. **Recurring Tasks** — Daily/weekly/monthly task repetition
6. **Calendar View** — Monthly/weekly calendar display of tasks by due date
7. **Subtasks / Checklists** — Break tasks into smaller checkable items
8. **Activity Log** — Full audit trail of changes per task
9. **Drag & Drop Kanban Board** — Visual task management with swim lanes
10. **Mobile Apps** — React Native apps for iOS and Android
11. **OAuth2 Login** — Google, GitHub, Microsoft social login
12. **API Rate Limiting** — Token bucket per user to prevent abuse
13. **Offline Support** — Service worker + IndexedDB for offline task editing
14. **Advanced Analytics** — Charts: completion rate over time, productivity heatmap
15. **Export** — Export tasks to CSV / PDF reports

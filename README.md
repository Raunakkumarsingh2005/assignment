# Primetrade Task Manager — Backend Developer Assignment

A full-stack application with a **Spring Boot** REST API backend and **React.js** frontend, demonstrating JWT authentication, role-based access control, and full CRUD operations.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Spring Boot 3.2.x, Java 21 |
| Security | Spring Security + JWT (jjwt 0.12.x) |
| Database | PostgreSQL + Spring Data JPA |
| API Docs | SpringDoc OpenAPI (Swagger UI) |
| Frontend | React 18 + Vite |
| Styling | Vanilla CSS (custom dark design system) |

---

## Getting Started

### Prerequisites
- Java 21+
- Maven 3.9+
- Node.js 18+
- PostgreSQL 14+

---

### Database Setup

```sql
CREATE DATABASE assignment_db;
```

Default credentials: `postgres / postgres` on `localhost:5432`. Change in `backend/src/main/resources/application.yml` if needed.

---

### Backend Setup

```bash
cd backend
mvn spring-boot:run
```

The backend starts on **http://localhost:8080**

**Default admin user** (seeded automatically):
- Email: `admin@primetrade.ai`
- Password: `admin123`

---

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend starts on **http://localhost:5173**

---

## API Endpoints

### Authentication
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Public | Register new user |
| POST | `/api/v1/auth/login` | Public | Login, returns JWT |

### Tasks
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/v1/tasks` | Authenticated | Get tasks (admin=all, user=own) |
| POST | `/api/v1/tasks` | Authenticated | Create a task |
| GET | `/api/v1/tasks/{id}` | Authenticated | Get task by ID |
| PUT | `/api/v1/tasks/{id}` | Authenticated | Update task |
| DELETE | `/api/v1/tasks/{id}` | Authenticated | Delete task |

### Users (Admin Only)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/v1/users` | ADMIN | List all users |
| GET | `/api/v1/users/{id}` | ADMIN | Get user by ID |
| DELETE | `/api/v1/users/{id}` | ADMIN | Delete user |

---

## API Documentation

Swagger UI available at: **http://localhost:8080/swagger-ui.html**

---

## Security Features

- **JWT Authentication**: Stateless, 24-hour expiry
- **BCrypt Password Hashing**: Strength factor 10
- **Role-Based Access**: `USER` and `ADMIN` roles enforced via `@PreAuthorize`
- **Input Validation**: Bean Validation on all request bodies
- **CORS**: Configured for React dev server (`localhost:5173`)
- **Global Exception Handling**: Consistent error response structure

---

## Scalability Notes

1. **Stateless JWT** — horizontally scalable, no session affinity needed
2. **HikariCP Connection Pool** — efficient DB connection management
3. **Repository Pattern** — database implementation can be swapped without touching business logic
4. **Modular package structure** — adding new domains (e.g. `products`) requires only: entity + repository + service + controller
5. **Optional enhancements**:
   - Redis cache for JWT blacklisting / rate limiting
   - Docker + docker-compose for containerized deployment
   - Kafka for async task notifications
   - Load balancer (Nginx) in front of multiple Spring Boot instances

---

## Project Structure

```
assignment/
├── backend/                          Spring Boot project
│   └── src/main/java/com/primetrade/app/
│       ├── config/                   Security, CORS, Swagger, DataInitializer
│       ├── controller/               REST controllers (v1)
│       ├── dto/                      Request/Response DTOs
│       ├── entity/                   JPA entities + enums
│       ├── exception/                Global error handler
│       ├── repository/               Spring Data JPA repositories
│       ├── security/                 JWT filter, util, UserDetailsService
│       └── service/                  Business logic
└── frontend/                         React + Vite project
    └── src/
        ├── api/                      Axios API modules
        ├── components/               Navbar, Modal, ProtectedRoute
        ├── context/                  AuthContext
        └── pages/                    Login, Register, Dashboard, Tasks, AdminPanel
```

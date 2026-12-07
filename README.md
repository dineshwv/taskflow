# TaskFlow

TaskFlow is a project and task management app with a Spring Boot REST API and a React single-page frontend.

## Features

- Register and sign in with BCrypt-protected passwords and stateless 24-hour JWTs.
- Create, view, update, and delete projects.
- Create, update, move, and delete tasks with priority and due dates.
- View task totals by status on the projects page.
- Each project and task endpoint is scoped to the signed-in user's projects.
- Responsive task board, with overdue tasks highlighted.

## Requirements

- Java 17
- Maven 3.8+
- Node.js 18+ and npm

## Run locally

From the project root, start the backend:

```shell
mvn spring-boot:run
```

In another terminal, start the frontend:

```shell
cd frontend
npm install && npm run dev
```

Open <http://localhost:5173>. The API runs on <http://localhost:8080>; Swagger UI is at <http://localhost:8080/swagger-ui.html>, and the in-memory H2 console is at <http://localhost:8080/h2-console>.

The default H2 database is in memory and resets when the backend stops. Set `JWT_SECRET` to a secret of at least 32 bytes before deploying. The frontend API origin can be overridden with `VITE_API_URL`; the allowed browser origin can be changed with `CORS_ORIGIN` (default `http://localhost:5173`).

## API

All endpoints except authentication and the documented Swagger/H2 paths require `Authorization: Bearer <token>`. Request validation failures return `{"message":"..."}`. A resource outside the signed-in user's ownership returns 404.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register` | Register; returns token, name, and email |
| POST | `/api/auth/login` | Sign in; returns token, name, and email |
| GET | `/api/projects` | List the signed-in user's projects |
| POST | `/api/projects` | Create a project |
| GET | `/api/projects/{id}` | Get an owned project |
| PUT | `/api/projects/{id}` | Update an owned project |
| DELETE | `/api/projects/{id}` | Delete an owned project and its tasks |
| GET | `/api/projects/{projectId}/tasks` | List tasks in an owned project |
| POST | `/api/projects/{projectId}/tasks` | Create a task in an owned project |
| PUT | `/api/tasks/{id}` | Update an owned task |
| DELETE | `/api/tasks/{id}` | Delete an owned task |
| GET | `/api/dashboard` | Get the user's TODO, IN_PROGRESS, and DONE task counts |

Task status values are `TODO`, `IN_PROGRESS`, and `DONE`; priority values are `LOW`, `MEDIUM`, and `HIGH`. Dates use ISO format (`YYYY-MM-DD`).

## Switch to MySQL

In `src/main/resources/application.properties`, comment out the H2 datasource settings and uncomment the MySQL settings. Set the `DB_USERNAME` and `DB_PASSWORD` environment variables (or replace their defaults) for your MySQL account. Create or allow the configured `taskflow` database to be created, then start the backend as above. The MySQL Connector/J driver is already included.

# SkillOrbit

SkillOrbit is a learning workspace for planning study sessions, tracking progress, journaling, and practicing code. This README is the main setup and project guide for the frontend, backend, and database.

## Contents

- [Technology stack](#technology-stack)
- [Features and routes](#features-and-routes)
- [Project structure](#project-structure)
- [Requirements](#requirements)
- [Run locally with the default database](#run-locally-with-the-default-database)
- [Use MySQL instead of H2](#use-mysql-instead-of-h2)
- [Configuration](#configuration)
- [Backend API](#backend-api)
- [Tests and production build](#tests-and-production-build)
- [Troubleshooting](#troubleshooting)

## Technology stack

### Frontend

- **Next.js 16** with the App Router and **React 19**
- **TypeScript**
- **Tailwind CSS 4** for styling
- **Lucide React** for icons
- **Monaco Editor** (`@monaco-editor/react`) for the coding practice page
- **Recharts** for charts
- **clsx** and **tailwind-merge** for composing CSS classes

### Backend

- **Java 25**
- **Spring Boot 4.1.4** and Spring MVC for the REST API
- **Spring Security** for authentication and authorization
- **Spring Data JPA / Hibernate** for persistence
- **Bean Validation** for validating request data
- **Flyway** for versioned database migrations
- **Maven** (the Maven wrapper is in `backend`)

### Database

- **H2** is the default local database. It is file-backed, so data remains between backend restarts.
- **MySQL** is supported as an alternative. It uses its own Flyway migration scripts.

## Features and routes

The frontend currently contains these routes:

| Route | Page |
| --- | --- |
| `/` | Home / learning dashboard |
| `/login` | Sign in |
| `/register` | Create an account |
| `/analytics` | Learning analytics |
| `/calendar` | Study calendar |
| `/coding` | Coding practice |
| `/journal` | Study journal |
| `/revisions` | Revision planning |
| `/settings` | User settings and profile |
| `/subjects` | Subject tracking |
| `/tasks` | Study tasks |
| `/timer` | Study timer |

Account registration, login, session lookup/logout, and profile management are backed by the Spring API. Other learning workspace pages are part of the frontend; their presence does not imply a corresponding backend API or database table.

## Project structure

```text
.
├── README.md
├── frontend/
│   ├── package.json                 # Frontend dependencies and npm scripts
│   └── src/
│       ├── app/                     # Next.js routes, layout, and global styles
│       ├── components/              # Shared UI components
│       └── lib/auth.ts              # API client and account/profile types
└── backend/
    ├── pom.xml                      # Java version and backend dependencies
    ├── mvnw.cmd                     # Maven wrapper for Windows
    ├── start-mysql.ps1              # Interactive MySQL startup helper
    └── src/
        ├── main/java/com/devtrack/
        │   ├── config/              # Security and CORS configuration
        │   ├── controller/          # REST endpoints
        │   ├── dto/                 # API request and response types
        │   ├── entity/              # JPA entities
        │   ├── repository/          # Spring Data repositories
        │   └── service/             # Application/business logic
        ├── main/resources/
        │   ├── application.yml      # Server, database, and CORS defaults
        │   ├── db/migration/        # H2-compatible Flyway migrations
        │   └── db/migration-mysql/  # MySQL Flyway migrations
        └── test/                    # Backend tests
```

## Requirements

- **Node.js 20.9 or newer** and npm
- **JDK 25** (the backend is configured to compile for Java 25)
- For the MySQL option only: a running **MySQL server** and a database/user with permission to create and update tables

On Windows, confirm the tools are available in PowerShell:

```powershell
node --version
npm --version
java -version
```

If Java is not JDK 25, set `JAVA_HOME` to your JDK 25 installation before running Maven. For example:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-25'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
java -version
```

## Run locally with the default database

Use two terminals from the project root (the directory containing `README.md`).

### 1. Start the backend and H2 database

The default configuration starts a file-backed H2 database automatically; you do not need to install or start a separate database server.

```powershell
cd .\backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-25'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
.\mvnw.cmd spring-boot:run
```

The API starts at `http://localhost:8080`. On first startup, Flyway applies the H2 migrations. The database files are stored under `backend/data/` when the backend is launched from its directory.

### 2. Start the frontend

```powershell
cd .\frontend
npm install
npm run dev
```

Open **http://localhost:3000**. The frontend's API client uses `http://localhost:8080` by default, so no frontend environment file is required for a standard local run.

### 3. Check the services

- Frontend: `http://localhost:3000`
- Backend health check: `http://localhost:8080/api/health`

The health endpoint should return JSON with `"status": "ok"`.

Stop each development server with **Ctrl+C** in its terminal.

## Use MySQL instead of H2

You can either use the supplied PowerShell launcher or set the backend environment variables yourself. Do not run both methods at the same time.

### Option A: use the supplied launcher

1. Start MySQL and make sure it accepts connections on `localhost:3306`.
2. In PowerShell, run:

   ```powershell
   cd .\backend
   .\start-mysql.ps1
   ```

3. Enter the MySQL username when prompted (press Enter to use `devtrack_app`) and enter its password.

The launcher checks for JDK 25, MySQL on port 3306, and an unused backend port 8080. It configures the MySQL JDBC driver and selects `db/migration-mysql`.

### Option B: configure and start the backend manually

Create the database and a user in MySQL, or use an existing database and account. For example, run the following in a MySQL client and replace the example password with your own:

```sql
CREATE DATABASE devtrack;
CREATE USER 'devtrack_app'@'localhost' IDENTIFIED BY 'replace-with-a-local-password';
GRANT ALL PRIVILEGES ON devtrack.* TO 'devtrack_app'@'localhost';
```

Then, in PowerShell:

```powershell
cd .\backend
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-25'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
$env:DB_URL = 'jdbc:mysql://localhost:3306/devtrack?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC'
$env:DB_USERNAME = 'devtrack_app'
$env:DB_PASSWORD = 'replace-with-a-local-password'
$env:DB_DRIVER = 'com.mysql.cj.jdbc.Driver'
$env:SPRING_FLYWAY_LOCATIONS = 'classpath:db/migration-mysql'
.\mvnw.cmd spring-boot:run
```

Keep real passwords out of source control. These environment variables apply only to the current PowerShell session. Flyway applies the MySQL migrations on startup. The frontend can continue using its default API URL.

## Configuration

Backend defaults are in `backend/src/main/resources/application.yml` and can be overridden with environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `DB_URL` | File-backed H2 URL | JDBC connection URL |
| `DB_USERNAME` | `sa` | Database username |
| `DB_PASSWORD` | Empty | Database password |
| `DB_DRIVER` | `org.h2.Driver` | JDBC driver class |
| `SPRING_FLYWAY_LOCATIONS` | `classpath:db/migration` | Flyway migration folder |
| `SERVER_PORT` | `8080` | Backend HTTP port |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000,http://127.0.0.1:3000` | Allowed frontend origins |

For a frontend running on a non-default backend URL, set `NEXT_PUBLIC_API_BASE_URL` before starting Next.js, for example:

```powershell
$env:NEXT_PUBLIC_API_BASE_URL = 'http://localhost:8080'
npm run dev
```

## Backend API

The API base URL is `http://localhost:8080`.

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Service health check | Public |
| `POST` | `/api/auth/register` | Register and start a session | Public |
| `POST` | `/api/auth/login` | Log in and start a session | Public |
| `GET` | `/api/auth/me` | Get the current signed-in user | Required |
| `POST` | `/api/auth/logout` | End the current session | Public |
| `GET` | `/api/profile` | Get the signed-in user's profile | Required |
| `PUT` | `/api/profile` | Update the signed-in user's profile | Required |
| `PUT` | `/api/profile/image` | Upload an image (`multipart/form-data`, field `file`) | Required |
| `GET` | `/api/profile/image` | Get the signed-in user's image | Required |
| `DELETE` | `/api/profile/image` | Remove the signed-in user's image | Required |

Authentication uses a server-side session cookie. The frontend sends requests with credentials enabled. Passwords are hashed with BCrypt; they are not stored as plain text.

## Tests and production build

Run backend tests from the `backend` folder (with JDK 25 configured):

```powershell
.\mvnw.cmd test
```

Run frontend lint and create a production build from the `frontend` folder:

```powershell
npm run lint
npm run build
```

To serve the frontend production build locally, run `npm run start` after the build.

## Troubleshooting

- **Unsupported class file version / wrong Java version:** check `java -version`, then set `JAVA_HOME` and prepend its `bin` directory to `Path` as shown above. Use JDK 25.
- **Frontend cannot reach the backend:** verify that the backend is running on port 8080 and `/api/health` responds. If you changed the backend URL, set `NEXT_PUBLIC_API_BASE_URL` and restart the frontend.
- **Port 3000 or 8080 is already in use:** stop the other process or configure an unused port. If changing the backend port, update `NEXT_PUBLIC_API_BASE_URL` to match.
- **MySQL connection refused:** start MySQL and verify it is listening on port 3306 before launching the backend with MySQL settings.
- **Database schema errors:** confirm that the backend is using the migration folder for the selected database: `db/migration` for H2 or `db/migration-mysql` for MySQL. Flyway migrations run when the application starts.

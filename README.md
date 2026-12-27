# 🐳 JWT Mock Server

A lightweight, zero-config mock backend with real JWT authentication (access and refresh tokens) and protected CRUD endpoints. Test login, token refresh and protected routes in your frontend or mobile app without setting up a backend or database.

> **Note:** For development and testing only, not for production. All data is stored in memory and is lost when the container restarts.

## ✨ Features

- JWT authentication with access and refresh tokens
- Password hashing with `bcryptjs`
- CORS enabled out of the box
- Protected CRUD endpoints at `/api/items`
- In-memory storage, no database needed
- Custom JWT secrets, or auto-generated ones

## 🛠️ Tech Stack

Node.js (`node:24-alpine`), Express, Docker

## ⚙️ How It Works

1. Sign up with a name, email and password.
2. Log in to get an `accessToken` and a `refreshToken`.
3. Send the access token in the `Authorization` header to use protected routes.
4. When the access token expires (15 minutes by default), send the refresh token to `/auth/refresh` to get a new one.

## 🚀 Setup

You only need [Docker](https://docs.docker.com/get-docker/) installed.

### Option 1: Docker Run

```bash
docker run -d -p 4000:4000 --name jwt-mock uddhavkhekade/jwt-mock-server:latest
```

With your own configuration (use this instead of the command above):

```bash
docker run -d -p 4000:4000 \
  --name jwt-mock \
  -e JWT_SECRET=your-secret-key \
  -e REFRESH_SECRET=your-refresh-secret \
  -e ACCESS_EXPIRY=30m \
  uddhavkhekade/jwt-mock-server:latest
```

### Option 2: Docker Compose

Create a `docker-compose.yml` file:

```yaml
services:
  jwt-mock:
    image: uddhavkhekade/jwt-mock-server:latest
    ports:
      - "4000:4000"
    environment:
      PORT: 4000
      JWT_SECRET: your-secret-key
      REFRESH_SECRET: your-refresh-secret
      ACCESS_EXPIRY: 15m
```

Then run:

```bash
docker compose up -d
```

## 🔧 Environment Variables

| Variable         | Default    | Description                  |
|------------------|------------|------------------------------|
| `PORT`           | `4000`     | Server port in the container |
| `JWT_SECRET`     | Random hex | Signs access tokens          |
| `REFRESH_SECRET` | Random hex | Signs refresh tokens         |
| `ACCESS_EXPIRY`  | `15m`      | Access token lifetime        |

## 📡 API Endpoints

| Method   | Endpoint         | Auth | Description                         |
|----------|------------------|------|-------------------------------------|
| `POST`   | `/auth/signup`   | No   | Create an account                   |
| `POST`   | `/auth/login`    | No   | Get access and refresh tokens       |
| `POST`   | `/auth/refresh`  | No   | Get a new access token              |
| `GET`    | `/auth/me`       | Yes  | Get the logged-in user              |
| `GET`    | `/api/items`     | Yes  | List your items                     |
| `POST`   | `/api/items`     | Yes  | Create an item (any JSON body)      |
| `DELETE` | `/api/items/:id` | Yes  | Delete an item                      |

Protected routes need the header `Authorization: Bearer <accessToken>`.

## 🧪 Usage

These commands use Bash syntax (Linux, macOS or Git Bash on Windows).

```bash
# Check server status
curl http://localhost:4000

# Sign up
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Alex","email":"alex@example.com","password":"password123"}'

# Log in
curl -X POST http://localhost:4000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alex@example.com","password":"password123"}'

# Get your profile
curl http://localhost:4000/auth/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Create an item
curl -X POST http://localhost:4000/api/items \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{"title":"My first item"}'

# List items
curl http://localhost:4000/api/items \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Delete an item
curl -X DELETE http://localhost:4000/api/items/<ITEM_ID> \
  -H "Authorization: Bearer <ACCESS_TOKEN>"

# Refresh the access token
curl -X POST http://localhost:4000/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<REFRESH_TOKEN>"}'
```

## 🛑 Stop and Remove

```bash
docker rm -f jwt-mock          # if started with docker run
docker compose down            # if started with Docker Compose
```

## 🔗 Links

- [Docker Hub](https://hub.docker.com/r/uddhavkhekade/jwt-mock-server)

## 💬 Feedback

Suggestions for v2 are welcome. Open an issue!
# Basketball Performance Tracker API

## Project Overview

The Basketball Performance Tracker API is a REST API designed to help basketball players and coaches keep track of teams, games, and player statistics. I chose this project because basketball is a big part of my life, and I wanted to build something that could actually be useful.

The application allows coaches to manage their teams, games, and player statistics while allowing players to access their own performance data. It also includes authentication, role-based authorization, player performance averages, input validation, error handling, automated testing, and cloud deployment.

## Technologies Used

- Node.js
- Express.js
- SQLite
- Sequelize ORM
- dotenv
- bcryptjs
- JSON Web Tokens (JWT)
- Jest
- Supertest
- Postman
- Git and GitHub
- Render

## Live Application

The API is deployed on Render and can be accessed at:

https://basketball-performance-tracker-api.onrender.com

## Database Design

The database contains four main resource types:

### Users

- id
- name
- email
- password (hashed)
- role
- tokenVersion

### Teams

- id
- name
- season
- coachId

### Games

- id
- teamId
- opponent
- date
- result

### Statistics

- id
- gameId
- playerId
- points
- rebounds
- assists
- steals
- blocks
- turnovers
- minutesPlayed

### Relationships

- One coach can manage multiple teams.
- Each team belongs to one coach.
- One team can have multiple games.
- Each game belongs to one team.
- One game can have multiple player statistics records.
- Each statistics record belongs to one game and one player.
- One player can have multiple statistics records.

Foreign keys are used to maintain these relationships. Deleting a team also deletes its associated games and statistics. Deleting a game deletes its associated statistics.

Duplicate statistics records for the same player and game are not allowed.

## Setup Instructions

### 1. Clone the repository

```bash
git clone https://github.com/MarcosPachecoPadilla/basketball-performance-tracker-api.git
cd basketball-performance-tracker-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a .env file in the root directory with the following variables:

```env
PORT=3000
NODE_ENV=development
DB_NAME=basketball.db
JWT_SECRET=your-generated-secret
JWT_EXPIRES_IN=24h
```

A JWT secret can be generated using the following command:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

The .env file is excluded from GitHub to protect sensitive information.

### 4. Set up the database

```bash
npm run setup
```

### 5. Seed the database

```bash
npm run seed
```

This creates:

- 8 users (2 coaches and 6 players)
- 3 teams
- 6 games
- 12 player statistics records

Running the seed command resets the existing database and replaces its data with sample data. Seeding is not allowed in production.

### 6. Start the server

```bash
npm start
```

The local API will be available at:

http://localhost:3000

## Authentication

The API uses JWT authentication to protect its resources. Passwords are hashed using bcryptjs before being stored in the database.

Users receive a JWT token after successfully logging in. This token must be included in the Authorization header when accessing protected endpoints.

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Tokens expire after 24 hours. Logging out invalidates the user's existing session tokens.

### Authentication Endpoints

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| POST | /api/auth/register | name, email, password | 201 - Registered user |
| POST | /api/auth/login | email, password | 200 - JWT token and user |
| POST | /api/auth/logout | JWT token | 200 - Success message |

Example registration request:

```json
{
    "name": "Alex Johnson",
    "email": "alex@example.com",
    "password": "password123"
}
```

New users are registered as players. Users cannot register themselves as coaches.

Example login request:

```json
{
    "email": "daniel@example.com",
    "password": "password123"
}
```

Example successful login response:

```json
{
    "message": "Login successful",
    "token": "example-jwt-token",
    "user": {
        "id": 3,
        "name": "Daniel Smith",
        "email": "daniel@example.com",
        "role": "player"
    }
}
```

### Local Test Accounts

The following sample accounts are available after running the seed command locally.

| Role | Email | Password |
|---|---|---|
| Coach | coach1@example.com | password123 |
| Coach | coach2@example.com | password123 |
| Player | daniel@example.com | password123 |
| Player | james@example.com | password123 |

These accounts are for local development and testing. Production coach credentials are configured separately through environment variables.

## Authorization

The application uses role-based authorization with two roles: coach and player.

### Coaches

- Can create teams.
- Can update and delete their own teams.
- Can manage games belonging to their own teams.
- Can create, update, and delete statistics for their own teams.
- Cannot access statistics belonging to another coach's teams.

### Players

- Can register and log in.
- Can retrieve their own statistics.
- Can view their own performance averages.
- Cannot view another player's statistics or averages.
- Cannot create, update, or delete teams, games, or statistics.

Authentication middleware verifies the user's token, while authorization middleware checks the user's role and resource permissions.

## API Endpoints

All POST and PUT requests containing data use JSON with the Content-Type header set to application/json.

The teams, games, and statistics endpoints require a valid JWT token. The id parameter represents the ID of an existing resource.

### Teams

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/teams | None | 200 - Array of teams |
| GET | /api/teams/:id | id | 200 - Team object |
| POST | /api/teams | name, season | 201 - Created team |
| PUT | /api/teams/:id | id, fields to update | 200 - Updated team |
| DELETE | /api/teams/:id | id | 200 - Success message |
| GET | /api/teams/:id/games | id | 200 - Array of games |

Example POST request:

```json
{
    "name": "Elkins Eagles",
    "season": "2026-2027"
}
```

The coachId is assigned based on the authenticated coach.

### Games

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/games | None | 200 - Array of games |
| GET | /api/games/:id | id | 200 - Game object |
| POST | /api/games | teamId, opponent, date, result | 201 - Created game |
| PUT | /api/games/:id | id, fields to update | 200 - Updated game |
| DELETE | /api/games/:id | id | 200 - Success message |

Example POST request:

```json
{
    "teamId": 1,
    "opponent": "Charleston Tigers",
    "date": "2026-11-10",
    "result": "win"
}
```

The teamId must belong to an existing team. Coaches can only manage games belonging to their own teams. The result must be either win or loss, and dates should use the YYYY-MM-DD format.

### Statistics

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/statistics | None | 200 - Array of statistics |
| GET | /api/statistics/:id | id | 200 - Statistics object |
| POST | /api/statistics | gameId, playerId | 201 - Created statistics |
| PUT | /api/statistics/:id | id, fields to update | 200 - Updated statistics |
| DELETE | /api/statistics/:id | id | 200 - Success message |
| GET | /api/statistics/player/:playerId/averages | playerId | 200 - Player averages |

Example POST request:

```json
{
    "gameId": 1,
    "playerId": 3,
    "points": 18,
    "rebounds": 5,
    "assists": 4,
    "steals": 2,
    "blocks": 0,
    "turnovers": 2,
    "minutesPlayed": 30
}
```

The gameId must belong to an existing game, and the playerId must belong to an existing player. All numerical statistics must be non-negative integers. Duplicate statistics for the same player and game are rejected.

## Player Performance Averages

The API includes an endpoint that calculates a player's average points, rebounds, and assists based on their recorded games.

```text
GET /api/statistics/player/3/averages
```

Example response:

```json
{
    "playerId": 3,
    "gamesPlayed": 2,
    "averagePoints": 16.5,
    "averageRebounds": 4.5,
    "averageAssists": 5
}
```

This allows players to track their performance across multiple games without having to calculate their averages manually.

## Response Formats

Successful GET, POST, and PUT requests return JSON objects or arrays. Resource objects include their ID, fields, and timestamps.

Example successful response:

```json
{
    "id": 1,
    "name": "Elkins Eagles",
    "season": "2026-2027",
    "coachId": 1,
    "createdAt": "2026-12-16T03:54:30.870Z",
    "updatedAt": "2026-12-16T03:54:30.870Z"
}
```

Example DELETE response:

```json
{
    "message": "Team deleted successfully"
}
```

Example error response:

```json
{
    "error": "Team not found"
}
```

Example authorization error:

```json
{
    "error": "You can only view your own statistics"
}
```

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid or missing data |
| 401 | Missing, invalid, or expired authentication token |
| 403 | User does not have permission |
| 404 | Resource or endpoint not found |
| 500 | Internal server error |

## Middleware and Error Handling

The API uses middleware for parsing JSON requests, logging requests, validating request bodies, authenticating users, checking permissions, and handling errors.

The application checks for:

- Missing required fields.
- Incorrect data types.
- Negative statistics.
- Invalid database relationships.
- Duplicate emails.
- Duplicate statistics records.
- Missing or invalid authentication tokens.
- Unauthorized actions.
- Resources that do not exist.

Errors are returned in JSON format with appropriate HTTP status codes.

## Testing

Run the automated tests with:

```bash
npm test
```

The project includes 33 automated tests using Jest and Supertest.

The tests cover:

- User registration, login, and logout.
- Password and authentication validation.
- JWT authentication and session invalidation.
- Coach and player permissions.
- Team CRUD operations.
- Game CRUD operations.
- Statistics CRUD operations.
- Resource ownership restrictions.
- Input validation and error handling.
- Duplicate statistics prevention.
- Games belonging to a specific team.
- Player performance averages.

All 33 automated tests passed.

The tests use a separate in-memory SQLite database so they do not interfere with the development database.

The API was also tested manually using Postman in both the local and production environments. These tests included successful requests as well as invalid and unauthorized requests.

When updating or deleting a resource, use an existing ID. IDs from saved examples may no longer exist after deletion.

## Production Deployment

The application is deployed on Render as a Node.js web service connected to the main branch of the GitHub repository.

The production environment uses the following environment variables:

- NODE_ENV
- NODE_VERSION
- DB_NAME
- JWT_SECRET
- JWT_EXPIRES_IN
- COACH_EMAIL
- COACH_PASSWORD

The PORT variable is provided automatically by Render.

The production database is initialized using:

```bash
npm run setup:production
```

The application is started using:

```bash
npm start
```

The production setup allows the coach account to be configured without hardcoding production credentials in the source code.

Automatic deployment is enabled, allowing Render to redeploy the application when changes are pushed to the main branch.

The application currently uses Render's free plan. The service may take longer to respond after periods of inactivity. Since the free plan does not provide persistent disks, SQLite data may be lost when the service restarts or redeploys.

## Postman Documentation

The public API documentation includes example requests and responses for authentication, teams, games, statistics, authorization, and error handling.

The documentation was created using Postman and published through Fern.

[View API Documentation](https://basketball-performance-tracker-api.docs.buildwithfern.com)

## Future Improvements

- Add more advanced player performance analytics.
- Add shooting percentages and additional basketball statistics.
- Allow coaches to manage team rosters.
- Add player performance comparisons across seasons.
- Use a persistent cloud database.
- Build a frontend interface for coaches and players.

## Author

Marcos Pacheco Padilla

CMSI-309 - Application Development I: Backend

Davis & Elkins College
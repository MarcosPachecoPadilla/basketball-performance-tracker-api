# basketball-performance-tracker-api

## Project Overview

The Basketball Performance Tracker API is a REST API designed to help basketball players and coaches keep track of teams, games, and player statistics. I chose this project because basketball is a big part of my life, and I wanted to build something that could actually be useful.

This MVP focuses on the database, CRUD operations, validation, error handling, and testing.

## Technologies Used

- Node.js
- Express.js
- SQLite
- Sequelize ORM
- dotenv
- Jest
- Supertest
- Postman
- Git and GitHub

## Database Design

The database contains three main resource types:

### Teams

- id
- name
- season

### Games

- id
- teamId
- opponent
- date
- result

### Statistics

- id
- gameId
- playerName
- points
- rebounds
- assists
- steals
- blocks
- turnovers
- minutesPlayed

### Relationships

- One team can have multiple games.
- One game belongs to one team.
- One game can have multiple player statistics records.
- Each statistics record belongs to one game.

Foreign keys are used to maintain these relationships. Deleting a team also deletes its associated games and statistics. Deleting a game deletes its associated statistics.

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
```

### 4. Set up the database

```bash
npm run setup
```

### 5. Seed the database

```bash
npm run seed
```

This creates 3 teams, 6 games, and 12 player statistics records.

Running the seed command resets the existing database and replaces its data with sample data.

### 6. Start the server

```bash
npm start
```

The API will be available at:

http://localhost:3000

## API Endpoints

All POST and PUT requests use JSON with the Content-Type header set to application/json.

The id parameter represents the ID of an existing resource.

### Teams

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/teams | None | 200 - Array of teams |
| GET | /api/teams/:id | id | 200 - Team object |
| POST | /api/teams | name, season | 201 - Created team |
| PUT | /api/teams/:id | id, at least one team field | 200 - Updated team |
| DELETE | /api/teams/:id | id | 200 - Success message |

Example POST request:

```json
{
    "name": "Morgantown Hawks",
    "season": "2026-2027"
}
```

### Games

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/games | None | 200 - Array of games |
| GET | /api/games/:id | id | 200 - Game object |
| POST | /api/games | teamId, opponent, date, result | 201 - Created game |
| PUT | /api/games/:id | id, at least one game field | 200 - Updated game |
| DELETE | /api/games/:id | id | 200 - Success message |

Example POST request:

```json
{
    "teamId": 1,
    "opponent": "Morgantown Hawks",
    "date": "2026-12-10",
    "result": "win"
}
```

The teamId must belong to an existing team. The result must be either win or loss. Dates should use the YYYY-MM-DD format.

### Statistics

| Method | Endpoint | Required Parameters | Response |
|---|---|---|---|
| GET | /api/statistics | None | 200 - Array of statistics |
| GET | /api/statistics/:id | id | 200 - Statistics object |
| POST | /api/statistics | gameId, playerName | 201 - Created statistics |
| PUT | /api/statistics/:id | id, at least one statistics field | 200 - Updated statistics |
| DELETE | /api/statistics/:id | id | 200 - Success message |

Example POST request:

```json
{
    "gameId": 1,
    "playerName": "Alex Johnson",
    "points": 22,
    "rebounds": 6,
    "assists": 5,
    "steals": 2,
    "blocks": 1,
    "turnovers": 3,
    "minutesPlayed": 32
}
```

The gameId must belong to an existing game. All numerical statistics must be non-negative integers. Statistics that are not provided when creating a record default to 0.

## Response Formats

Successful GET, POST, and PUT requests return JSON objects or arrays. Resource objects include their ID, fields, and timestamps.

Example successful response:

```json
{
    "id": 1,
    "name": "Elkins Eagles",
    "season": "2026-2027",
    "createdAt": "2026-12-14T02:13:58.821Z",
    "updatedAt": "2026-12-14T02:13:58.821Z"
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

## HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Invalid or missing data |
| 404 | Resource or endpoint not found |
| 500 | Internal server error |

## Middleware and Error Handling

The API uses middleware for parsing JSON requests, logging requests, validating request bodies, and handling errors.

The API checks for missing fields, incorrect data types, negative statistics, and invalid database relationships. Errors are returned in JSON format with appropriate HTTP status codes.

## Testing

Run the automated tests with:

```bash
npm test
```

The project includes six tests using Jest and Supertest:

- Create a team successfully.
- Reject a team without a name.
- Create a game successfully.
- Reject a game with an invalid team ID.
- Create statistics successfully.
- Reject statistics with negative points.

The tests use a separate in-memory SQLite database so they do not interfere with the development database.

The CRUD endpoints and error handling can also be tested using Postman. When updating or deleting a resource, use an existing ID. IDs from saved examples may no longer exist after deletion.

## Postman Documentation

The public API documentation includes example requests and responses for the CRUD endpoints and error handling. It was created using Postman and published through Fern.

[View API Documentation](https://basketball-performance-tracker-api.docs.buildwithfern.com)

## Future Improvements

- User registration and login.
- JWT authentication.
- Player and coach roles with different permissions.
- Player performance averages.
- Additional testing.
- Cloud deployment.

## Author

Marcos Pacheco Padilla

CMSI-309 - Application Development I: Backend
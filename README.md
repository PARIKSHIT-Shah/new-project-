# Discussion Tree App

A mini discussion / learning system built with React, Node.js, Express, and SQLite.

## What it does

- Create discussion topics
- Add nested replies and follow-up points
- Edit and delete nodes
- Render a tree-style conversation flow
- Persist data in a local SQLite database

## Tech stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: SQLite

## Setup

1. Install dependencies:

```bash
npm install
```

2. Start the backend and frontend together:

```bash
npm run start
```

3. Open the app at:

```bash
http://localhost:5173
```

## API endpoints

- `GET /api/threads` - list all topics
- `GET /api/thread/:id` - get one topic and its nodes
- `POST /api/thread` - create a new topic
- `POST /api/node` - add a node to a topic
- `PUT /api/node/:id` - update a node
- `DELETE /api/node/:id` - delete a node and its child replies

## Notes

- The app includes a seeded sample thread when the database is first created.
- `discussion.db` is generated automatically and is ignored by Git.

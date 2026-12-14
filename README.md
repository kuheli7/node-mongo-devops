# Campus Notes Board

A small Express app for posting campus notes of up to 200 characters.
MongoDB stores the notes and visit count. The board shows the newest 20 notes.

## Run locally

Start MongoDB at `mongodb://localhost:27017/notesdb` and use Node.js 20 or newer.
Run `npm ci`, then `npm start`. Open http://localhost:3000.
Set `MONGO_URL` or `PORT` to use a different database or port.

## Run with Docker Compose

Run `docker compose up -d --build` and open http://localhost:3001.
Compose starts the app after MongoDB passes its health check.
Run `docker compose down` to stop both services. The named volume keeps the data.

## Continuous integration

GitHub Actions runs on every branch push and on pull requests targeting `main`.
It installs locked dependencies, runs the build check and HTTP tests, then builds the Docker image.

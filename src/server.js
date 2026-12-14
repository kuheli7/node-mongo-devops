const { setTimeout: delay } = require('node:timers/promises');
const { MongoClient } = require('mongodb');
const { createApp } = require('./app');
const { createMongoStore } = require('./store');

const port = Number(process.env.PORT || 3000);
const url = process.env.MONGO_URL || 'mongodb://localhost:27017/notesdb';
const client = new MongoClient(url, { serverSelectionTimeoutMS: 3000 });

async function start() {
  for (let attempt = 1; attempt <= 10; attempt++) {
    try {
      await client.connect();
      break;
    } catch (error) {
      if (attempt === 10) throw error;
      console.warn(`MongoDB connection attempt ${attempt} failed. Retrying in 3 seconds.`);
      await delay(3000);
    }
  }

  const app = createApp(createMongoStore(client.db()));
  const server = app.listen(port, () => {
    console.log(`Server listening on port ${server.address().port}`);
  });
  process.once('SIGTERM', () => server.close(() => client.close()));
}

start().catch(async error => {
  console.error(error.message);
  await client.close();
  process.exitCode = 1;
});

try {
  const { createApp } = require('../src/app');
  const { createMemoryStore } = require('../src/store');
  createApp(createMemoryStore());
  console.log('Build check passed');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}

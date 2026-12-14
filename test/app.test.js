const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createApp } = require('../src/app');
const { createMemoryStore } = require('../src/store');

let server;
let base;
before(async () => {
  server = createApp(createMemoryStore()).listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => new Promise(resolve => server.close(resolve)));

function postNote(text) {
  return fetch(base + '/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text })
  });
}

test('health reports the database is up', async () => {
  const response = await fetch(base + '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok', db: 'up' });
});

test('a posted note appears in the API', async () => {
  const text = 'Study group at noon';
  assert.equal((await postNote(text)).status, 201);
  const response = await fetch(base + '/api/notes');
  const notes = await response.json();
  assert.ok(notes.some(note => note.text === text));
});

test('empty notes are rejected', async () => {
  assert.equal((await postNote('')).status, 400);
});

test('the home page serves the board as HTML', async () => {
  const response = await fetch(base + '/');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  assert.match(html, /Campus Notes Board/);
  assert.match(html, /Served by container:/);
});

const os = require('node:os');
const express = require('express');
const { version } = require('../package.json');

function escapeText(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

// Forward rejected promises to the Express 4 error handler.
function route(handler) {
  return (req, res, next) => handler(req, res).catch(next);
}

function createApp(store) {
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  app.use(express.json());

  app.get('/', route(async (req, res) => {
    const up = await store.ping();
    const visits = up ? await store.incrementVisits() : 'unavailable';
    const notes = up ? await store.listNotes() : [];
    const items = notes.map(note => `<li>${escapeText(note.text)}</li>`).join('');
    res.send(`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Campus Notes Board</title>
<style>
  * { box-sizing: border-box; }
  body { max-width: 44rem; margin: 3rem auto; padding: 0 1rem; background: #faf8ef; color: #203e36; font: 1rem/1.5 system-ui; }
  h1, h2 { font-family: Georgia, serif; }
  label, textarea { display: block; }
  textarea, li { width: 100%; padding: .8rem; background: white; border: 1px solid #afbcb4; }
  button { margin-top: .6rem; padding: .6rem 1rem; background: #205446; color: white; border: 0; cursor: pointer; }
  ul { padding: 0; list-style: none; }
  li { margin-bottom: .5rem; white-space: pre-wrap; overflow-wrap: anywhere; }
</style></head><body><main>
<h1>Campus Notes Board</h1>
<p>Version ${version} · Visits: ${visits} · Database: ${up ? 'up' : 'down'}</p>
<form method="post" action="/notes"><label for="text">New note (up to 200 characters)</label>
<textarea id="text" name="text" maxlength="200" required></textarea>
<button type="submit">Post note</button></form>
<h2>Recent notes</h2>${items ? `<ul>${items}</ul>` : `<p>${up ? 'No notes yet.' : 'Notes unavailable.'}</p>`}
<footer><small>Served by container: ${escapeText(os.hostname())} · Total notes: ${notes.length}</small></footer>
</main></body></html>`);
  }));

  app.post('/notes', route(async (req, res) => {
    const text = req.body?.text;
    if (typeof text !== 'string' || !text.trim() || text.length > 200) {
      return res.status(400).json({ error: 'Enter a note between 1 and 200 characters.' });
    }
    await store.addNote(text.trim());
    if (req.is('application/json')) return res.status(201).json({ text: text.trim() });
    res.redirect(303, '/');
  }));

  app.get('/api/notes', route(async (req, res) => {
    res.json(await store.listNotes());
  }));

  app.get('/health', route(async (req, res) => {
    const up = await store.ping();
    res.status(up ? 200 : 503).json(up
      ? { status: 'ok', db: 'up' }
      : { status: 'degraded', db: 'down' });
  }));

  return app;
}

module.exports = { createApp };

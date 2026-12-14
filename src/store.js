function createMongoStore(db) {
  const notes = db.collection('notes');
  const counters = db.collection('counters');
  return {
    async addNote(text) {
      await notes.insertOne({ text, createdAt: new Date() });
    },
    async listNotes() {
      return notes.find({}, { projection: { _id: 0, text: 1, createdAt: 1 } })
        .sort({ createdAt: -1, _id: -1 }).limit(20).toArray();
    },
    async incrementVisits() {
      const counter = await counters.findOneAndUpdate(
        { _id: 'visits' }, { $inc: { count: 1 } }, { upsert: true, returnDocument: 'after' }
      );
      return counter.count;
    },
    async ping() {
      try {
        return (await db.command({ ping: 1 })).ok === 1;
      } catch {
        return false;
      }
    }
  };
}

function createMemoryStore() {
  const notes = [];
  let visits = 0;
  return {
    async addNote(text) { notes.unshift({ text, createdAt: new Date() }); },
    async listNotes() { return notes.slice(0, 20); },
    async incrementVisits() { return ++visits; },
    async ping() { return true; }
  };
}

module.exports = { createMongoStore, createMemoryStore };

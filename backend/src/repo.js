import { loadDB, saveDB } from './db.js';
import { getMongo } from './mongo.js';

const defaultData = {
  users: [
    { id: 'u1', name: 'Alice', role: 'employee', teamId: 'alpha' },
    { id: 'u2', name: 'Bob', role: 'manager', teamId: 'alpha' },
    { id: 'u3', name: 'Carol', role: 'admin' },
  ],
  teams: [
    { id: 'alpha', name: 'Alpha', riskScore: 22, notes: ['Stable workload'] },
    { id: 'beta', name: 'Beta', riskScore: 68, notes: ['High after-hours activity'] },
    { id: 'gamma', name: 'Gamma', riskScore: 31, notes: ['Survey response healthy'] },
  ],
  nudges: [
    { id: 'n1', teamId: 'alpha', text: 'Take a meeting-free afternoon', sent: '2026-05-20' },
    { id: 'n2', teamId: 'beta', text: 'Block focus time', sent: '2026-05-20' },
  ],
};

function isMongoEnabled() {
  return Boolean(process.env.MONGODB_URI);
}

function collectionName(kind) {
  // keep it simple/plural
  if (kind.endsWith('s')) return kind;
  return `${kind}s`;
}

async function ensureMongoSeed() {
  const { db } = await getMongo();

  // Seed only if collections are empty
  const usersCount = await db.collection('users').countDocuments();
  const teamsCount = await db.collection('teams').countDocuments();
  const nudgesCount = await db.collection('nudges').countDocuments();

  if (usersCount + teamsCount + nudgesCount > 0) return;

  await db.collection('users').insertMany(defaultData.users);
  await db.collection('teams').insertMany(defaultData.teams);
  await db.collection('nudges').insertMany(defaultData.nudges);
}

export async function initRepo() {
  if (isMongoEnabled()) {
    await ensureMongoSeed();
  } else {
    // file DB auto-seeds in loadDB
    loadDB();
  }
}

export async function list(kind) {
  if (isMongoEnabled()) {
    const { db } = await getMongo();
    const col = db.collection(collectionName(kind));
    return await col.find({}).toArray();
  }
  const data = loadDB();
  return data[kind] ?? [];
}

export async function insert(kind, doc) {
  if (isMongoEnabled()) {
    const { db } = await getMongo();
    const col = db.collection(collectionName(kind));
    await col.insertOne(doc);
    return doc;
  }
  const data = loadDB();
  data[kind] = data[kind] ?? [];
  data[kind].push(doc);
  saveDB(data);
  return doc;
}

export async function updateById(kind, id, patch) {
  if (isMongoEnabled()) {
    const { db } = await getMongo();
    const col = db.collection(collectionName(kind));
    await col.updateOne({ id }, { $set: patch }, { upsert: false });
    return true;
  }
  const data = loadDB();
  const arr = data[kind] ?? [];
  const idx = arr.findIndex((x) => x.id === id);
  if (idx === -1) return false;
  arr[idx] = { ...arr[idx], ...patch };
  saveDB(data);
  return true;
}

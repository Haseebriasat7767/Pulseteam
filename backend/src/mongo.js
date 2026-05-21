import { MongoClient } from 'mongodb';

let client;
let db;

function requiredEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

export async function getMongo() {
  if (db) return { client, db };

  const uri = requiredEnv('MONGODB_URI');
  const dbName = process.env.MONGODB_DB || 'pulseteam';

  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  return { client, db };
}

export async function closeMongo() {
  if (client) await client.close();
  client = undefined;
  db = undefined;
}

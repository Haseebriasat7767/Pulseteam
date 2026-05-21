import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '../../data.json');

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

function loadDB() {
  try {
    if (fs.existsSync(dbPath)) {
      return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    }
  } catch (e) {
    console.error('db load error:', e.message);
  }
  saveDB(defaultData);
  return defaultData;
}

function saveDB(data) {
  fs.writeFileSync(dbPath, JSON.stringify(data, null, 2));
}

export { loadDB, saveDB };

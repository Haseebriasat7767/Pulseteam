import { loadDB, saveDB } from './db.js';
import { canViewTeam, filterTeamsByRole, getUser } from './auth.js';

export function handleTeamUpdate(teamId, updates) {
  const db = loadDB();
  const team = db.teams.find(t => t.id === teamId);
  if (team) {
    Object.assign(team, updates);
    saveDB(db);
  }
  return team;
}

export function handleNudgeCreate(teamId, text) {
  const db = loadDB();
  const nudge = {
    id: `n${Date.now()}`,
    teamId,
    text,
    sent: new Date().toISOString().split('T')[0],
  };
  db.nudges.push(nudge);
  saveDB(db);
  return nudge;
}

export function handleUserCreate(name, role, teamId) {
  const db = loadDB();
  const user = {
    id: `u${Date.now()}`,
    name,
    role,
    teamId,
  };
  db.users.push(user);
  saveDB(db);
  return user;
}

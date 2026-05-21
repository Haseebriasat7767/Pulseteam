import { loadDB } from './db.js';

export function getUser(userId) {
  const db = loadDB();
  return db.users.find(u => u.id === userId);
}

export function canViewTeam(role) {
  return role === 'admin' || role === 'manager';
}

export function canViewPersonal(role) {
  return role === 'employee' || role === 'manager' || role === 'admin';
}

export function filterTeamsByRole(teams, role) {
  if (role === 'admin') return teams;
  if (role === 'manager') return teams;
  return [];
}

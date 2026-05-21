export function canViewTeam(role) {
  return role === 'admin' || role === 'manager';
}

export function canViewPersonal(role) {
  return role === 'employee' || role === 'manager' || role === 'admin';
}

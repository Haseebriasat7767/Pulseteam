import http from 'node:http';
import { URL } from 'node:url';
import { canViewTeam, getUser } from './auth.js';
import { handleNudgeCreate } from './routes.js';
import { initRepo, list } from './repo.js';

await initRepo();

const server = http.createServer(async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-user-id, x-role');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  const url = new URL(req.url, 'http://localhost:4000');
  const role = req.headers['x-role']?.toString() || 'employee';
  const userId = req.headers['x-user-id']?.toString() || 'u1';

  // Health check
  if (url.pathname === '/health') {
    return res.end(JSON.stringify({ ok: true, service: 'pulseteam-backend', timestamp: new Date().toISOString() }));
  }

  // User info
  if (url.pathname === '/api/me') {
    const user = getUser(userId);
    return res.end(JSON.stringify({ ...user, role }));
  }

  // Teams list
  if (url.pathname === '/api/teams') {
    const teams = await list('teams');
    const filtered = canViewTeam(role) ? teams : [];
    return res.end(JSON.stringify({ teams: filtered, canView: canViewTeam(role) }));
  }

  // Team health
  if (url.pathname === '/api/team-health') {
    const teams = await list('teams');
    const avg = Math.round(100 - teams.reduce((a, t) => a + t.riskScore, 0) / teams.length);
    return res.end(JSON.stringify({
      teams,
      canView: canViewTeam(role),
      averageWellness: avg,
    }));
  }

  // Nudges
  if (url.pathname === '/api/nudges') {
    const nudges = await list('nudges');
    return res.end(JSON.stringify({ nudges, count: nudges.length }));
  }

  // Create nudge
  if (url.pathname === '/api/nudges' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => (body += chunk.toString()));
    req.on('end', () => {
      const { teamId, text } = JSON.parse(body);
      const nudge = handleNudgeCreate(teamId, text);
      res.end(JSON.stringify({ success: true, nudge }));
    });
    return;
  }

  // Privacy info
  if (url.pathname === '/api/privacy') {
    return res.end(JSON.stringify({
      rules: ['No content capture', 'No keystrokes', 'Aggregate first', 'Opt-in nudges'],
      dataExport: 'supported',
      dataDelete: 'supported',
      compliance: ['GDPR-ready', 'no invasive monitoring'],
    }));
  }

  // Integrations
  if (url.pathname === '/api/integrations') {
    return res.end(JSON.stringify({
      slack: { status: 'placeholder', auth: 'OAuth', sync: 'events' },
      google: { status: 'placeholder', auth: 'OAuth', sync: 'calendar' },
      status: 'coming-soon',
    }));
  }

  // Summary
  if (url.pathname === '/api/summary') {
    const users = await list('users');
    const teams = await list('teams');
    const nudges = await list('nudges');
    const avg = Math.round(100 - teams.reduce((a, t) => a + t.riskScore, 0) / teams.length);
    return res.end(JSON.stringify({
      employees: users.filter(u => u.role === 'employee').length,
      teams: teams.length,
      nudges: nudges.length,
      highRiskTeams: teams.filter(t => t.riskScore >= 60).length,
      averageWellness: avg,
      status: 'healthy',
    }));
  }

  // Dashboard export
  if (url.pathname === '/api/export') {
    const users = await list('users');
    const teams = await list('teams');
    const nudges = await list('nudges');
    return res.end(JSON.stringify({
      exportedAt: new Date().toISOString(),
      data: { users, teams, nudges },
      format: 'json',
    }));
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'not_found', path: url.pathname }));
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, '0.0.0.0', () => console.log(`✓ PulseTeam backend running on http://0.0.0.0:${PORT}`));

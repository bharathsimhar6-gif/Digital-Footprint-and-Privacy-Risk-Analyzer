import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, seedUserWorkspace } from './db.js';
import {
  createRateLimiter,
  hashPassword,
  isValidEmail,
  maskIdentifier,
  parseCookies,
  sanitizeText,
  signToken,
  validatePasswordStrength,
  validateUrlList,
  verifyPassword,
  verifyToken,
} from './security.js';
import {
  computeDashboardMetrics,
  evaluateRiskCategories,
  formatScanRow,
  runSimulatedScan,
} from './analyzer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 5000);
const COOKIE_NAME = 'dfpa_session';

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      'http://localhost:5174',
      'http://127.0.0.1:5174',
    ],
    credentials: true,
  })
);
app.use(express.json({ limit: '256kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const authLimiter = createRateLimiter({ windowMs: 60_000, max: 40 });

function setAuthCookie(res, token) {
  const secureFlag = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureFlag}`
  );
}

function clearAuthCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
}

function requireAuth(req, res, next) {
  const cookies = parseCookies(req.headers.cookie);
  const authHeader = req.headers.authorization || '';
  const bearer = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const token = bearer || cookies[COOKIE_NAME];
  const payload = verifyToken(token);
  if (!payload || !payload.userId) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const user = db
    .prepare('SELECT id, name, email, role, two_factor_enabled, created_at FROM users WHERE id = ?')
    .get(payload.userId);
  if (!user) {
    clearAuthCookie(res);
    return res.status(401).json({ error: 'Session expired or user no longer exists.' });
  }
  req.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    twoFactorEnabled: Boolean(user.two_factor_enabled),
    createdAt: user.created_at,
  };
  return next();
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Digital Footprint & Privacy Risk Analyzer API' });
});

// ---------------- AUTH ROUTES ----------------

app.post('/api/auth/register', authLimiter, (req, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2) {
    return res.status(400).json({ error: 'Please enter a valid full name (at least 2 characters).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  const pwError = validatePasswordStrength(password);
  if (pwError) {
    return res.status(400).json({ error: pwError });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const result = db
    .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(name, email, hashPassword(password), 'Privacy Member');

  const userId = Number(result.lastInsertRowid);
  seedUserWorkspace(userId, { name, email, isDemo: false });

  const token = signToken({ userId, email });
  setAuthCookie(res, token);

  return res.status(201).json({
    token,
    user: {
      id: userId,
      name,
      email,
      role: 'Privacy Member',
      twoFactorEnabled: false,
    },
  });
});

app.post('/api/auth/login', authLimiter, (req, res) => {
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!isValidEmail(email) || !password) {
    return res.status(400).json({ error: 'Valid email and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken({ userId: user.id, email: user.email });
  setAuthCookie(res, token);

  return res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      twoFactorEnabled: Boolean(user.two_factor_enabled),
    },
  });
});

app.post('/api/auth/logout', (req, res) => {
  clearAuthCookie(res);
  res.json({ message: 'Logged out securely.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.post('/api/auth/forgot-password', authLimiter, (req, res) => {
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) {
    // Generic message prevents account enumeration, while returning simulated mode note
    return res.json({
      message:
        'If an account exists for that email, a simulated local recovery code has been prepared.',
      demoResetToken: null,
    });
  }

  const resetCode = crypto.randomBytes(4).toString('hex').toUpperCase();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

  db.prepare('INSERT INTO reset_tokens (user_id, token, expires_at) VALUES (?, ?, ?)').run(
    user.id,
    resetCode,
    expiresAt
  );

  // In this local demo app without external SMTP, return the simulated token explicitly marked as demo-only
  return res.json({
    message:
      'Simulated password reset code generated locally (no external email server configured).',
    demoResetToken: resetCode,
    expiresAt,
  });
});

app.post('/api/auth/reset-password', authLimiter, (req, res) => {
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const token = sanitizeText(req.body?.token, 32).toUpperCase();
  const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

  if (!isValidEmail(email) || !token) {
    return res.status(400).json({ error: 'Email and recovery code are required.' });
  }
  const pwError = validatePasswordStrength(newPassword);
  if (pwError) {
    return res.status(400).json({ error: pwError });
  }

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) {
    return res.status(400).json({ error: 'Invalid recovery code or email.' });
  }

  const row = db
    .prepare(
      'SELECT * FROM reset_tokens WHERE user_id = ? AND token = ? AND used = 0 ORDER BY id DESC LIMIT 1'
    )
    .get(user.id, token);

  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(400).json({ error: 'Recovery code is invalid or expired.' });
  }

  db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
    hashPassword(newPassword),
    user.id
  );
  db.prepare('UPDATE reset_tokens SET used = 1 WHERE id = ?').run(row.id);

  return res.json({ message: 'Password updated securely. You may now sign in.' });
});

app.put('/api/auth/profile', requireAuth, (req, res) => {
  const name = sanitizeText(req.body?.name, 80);
  const role = sanitizeText(req.body?.role, 60) || req.user.role;
  const twoFactorEnabled =
    typeof req.body?.twoFactorEnabled === 'boolean'
      ? req.body.twoFactorEnabled
      : req.user.twoFactorEnabled;

  if (name.length < 2) {
    return res.status(400).json({ error: 'Display name must be at least 2 characters.' });
  }

  db.prepare(
    'UPDATE users SET name = ?, role = ?, two_factor_enabled = ?, updated_at = datetime(\'now\') WHERE id = ?'
  ).run(name, role, twoFactorEnabled ? 1 : 0, req.user.id);

  return res.json({
    user: {
      ...req.user,
      name,
      role,
      twoFactorEnabled,
    },
  });
});

app.delete('/api/auth/account', requireAuth, (req, res) => {
  db.prepare('DELETE FROM users WHERE id = ?').run(req.user.id);
  clearAuthCookie(res);
  return res.json({ message: 'All account data and scan records have been permanently deleted.' });
});

// ---------------- DASHBOARD ----------------

app.get('/api/dashboard', requireAuth, (req, res) => {
  const metrics = computeDashboardMetrics(db, req.user.id);
  res.json(metrics);
});

// ---------------- SCANS ----------------

app.get('/api/scans', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 25')
    .all(req.user.id);
  res.json({ scans: rows.map(formatScanRow) });
});

app.post('/api/scans', requireAuth, (req, res) => {
  const consentAccepted = Boolean(req.body?.consentAccepted);
  if (!consentAccepted) {
    return res.status(400).json({
      error: 'Explicit user consent is required before analyzing submitted identifiers.',
    });
  }

  const nameOrUsername = sanitizeText(req.body?.nameOrUsername, 80);
  const email = sanitizeText(req.body?.email, 160).toLowerCase();
  const socialUrls = validateUrlList(req.body?.socialUrls || [], 8);
  const websiteUrls = validateUrlList(req.body?.websiteUrls || [], 6);

  if (nameOrUsername.length < 2) {
    return res.status(400).json({ error: 'Enter a valid name or username (2+ characters).' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  const scan = runSimulatedScan({
    nameOrUsername,
    email,
    socialUrls,
    websiteUrls,
  });

  const result = db
    .prepare(`
      INSERT INTO scans
        (user_id, target_name, target_email_masked, social_urls_json, website_urls_json, consent_accepted, overall_score, exposure_level, risk_counts_json, findings_json, is_simulated)
      VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, 1)
    `)
    .run(
      req.user.id,
      scan.targetName,
      scan.targetEmailMasked,
      JSON.stringify(scan.socialUrls),
      JSON.stringify(scan.websiteUrls),
      scan.overallScore,
      scan.exposureLevel,
      JSON.stringify(scan.riskCounts),
      JSON.stringify(scan.findings)
    );

  const created = db.prepare('SELECT * FROM scans WHERE id = ?').get(result.lastInsertRowid);
  return res.status(201).json({ scan: formatScanRow(created) });
});

app.delete('/api/scans/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM scans WHERE id = ? AND user_id = ?').run(id, req.user.id);
  res.json({ message: 'Scan deleted.' });
});

app.delete('/api/scans', requireAuth, (req, res) => {
  db.prepare('DELETE FROM scans WHERE user_id = ?').run(req.user.id);
  res.json({ message: 'All scan history purged.' });
});

// ---------------- RISK ANALYSIS ----------------

app.get('/api/risk-analysis', requireAuth, (req, res) => {
  const row = db
    .prepare('SELECT answers_json FROM risk_assessments WHERE user_id = ?')
    .get(req.user.id);
  const answers = row ? JSON.parse(row.answers_json) : {};
  const socialRows = db
    .prepare('SELECT * FROM social_privacy_configs WHERE user_id = ?')
    .all(req.user.id)
    .map((r) => ({ ...r, checklist: JSON.parse(r.checklist_json || '[]') }));
  const categories = evaluateRiskCategories(answers, socialRows, req.user.twoFactorEnabled);
  res.json({ answers, categories });
});

app.put('/api/risk-analysis', requireAuth, (req, res) => {
  const incoming = req.body?.answers || {};
  const allowedKeys = [
    'publicPhoneOrAddress',
    'socialVisibility',
    'publicProfileIndexing',
    'passwordReuse',
    'locationTagging',
    'thirdPartyApps',
    'recoveryAudit',
  ];
  const row = db
    .prepare('SELECT answers_json FROM risk_assessments WHERE user_id = ?')
    .get(req.user.id);
  const current = row ? JSON.parse(row.answers_json) : {};
  const updated = { ...current };
  for (const key of allowedKeys) {
    if (typeof incoming[key] === 'string') {
      updated[key] = sanitizeText(incoming[key], 32);
    }
  }

  db.prepare(
    'UPDATE risk_assessments SET answers_json = ?, updated_at = datetime(\'now\') WHERE user_id = ?'
  ).run(JSON.stringify(updated), req.user.id);

  const socialRows = db
    .prepare('SELECT * FROM social_privacy_configs WHERE user_id = ?')
    .all(req.user.id)
    .map((r) => ({ ...r, checklist: JSON.parse(r.checklist_json || '[]') }));
  const categories = evaluateRiskCategories(updated, socialRows, req.user.twoFactorEnabled);

  res.json({ answers: updated, categories });
});

// ---------------- SOCIAL MEDIA PRIVACY ----------------

app.get('/api/social-privacy', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM social_privacy_configs WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.id);

  res.json({
    platforms: rows.map((r) => ({
      id: r.id,
      platform: r.platform,
      handle: r.handle,
      visibility: r.visibility,
      personalInfoExposed: Boolean(r.personal_info_exposed),
      locationRisk: r.location_risk,
      checklist: JSON.parse(r.checklist_json || '[]'),
      updatedAt: r.updated_at,
    })),
  });
});

app.put('/api/social-privacy/:platform', requireAuth, (req, res) => {
  const platform = decodeURIComponent(req.params.platform);
  const row = db
    .prepare('SELECT * FROM social_privacy_configs WHERE user_id = ? AND platform = ?')
    .get(req.user.id, platform);

  if (!row) {
    return res.status(404).json({ error: 'Social platform configuration not found.' });
  }

  const handle =
    typeof req.body?.handle === 'string' ? sanitizeText(req.body.handle, 100) : row.handle;
  const visibility = ['Public', 'Friends of Friends', 'Private'].includes(req.body?.visibility)
    ? req.body.visibility
    : row.visibility;
  const personalInfoExposed =
    typeof req.body?.personalInfoExposed === 'boolean'
      ? req.body.personalInfoExposed
        ? 1
        : 0
      : row.personal_info_exposed;
  const locationRisk = ['Low', 'Medium', 'High'].includes(req.body?.locationRisk)
    ? req.body.locationRisk
    : row.location_risk;
  const checklist = Array.isArray(req.body?.checklist)
    ? req.body.checklist.map((item) => ({
        id: sanitizeText(String(item.id || ''), 40),
        label: sanitizeText(String(item.label || ''), 140),
        done: Boolean(item.done),
      }))
    : JSON.parse(row.checklist_json || '[]');

  db.prepare(`
    UPDATE social_privacy_configs
    SET handle = ?, visibility = ?, personal_info_exposed = ?, location_risk = ?, checklist_json = ?, updated_at = datetime('now')
    WHERE id = ? AND user_id = ?
  `).run(
    handle,
    visibility,
    personalInfoExposed,
    locationRisk,
    JSON.stringify(checklist),
    row.id,
    req.user.id
  );

  return res.json({
    platform: {
      id: row.id,
      platform,
      handle,
      visibility,
      personalInfoExposed: Boolean(personalInfoExposed),
      locationRisk,
      checklist,
    },
  });
});

// ---------------- RECOMMENDATIONS ----------------

app.get('/api/recommendations', requireAuth, (req, res) => {
  const rows = db
    .prepare('SELECT * FROM recommendations WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.id);
  res.json({
    recommendations: rows.map((r) => ({
      id: r.id,
      recKey: r.rec_key,
      title: r.title,
      description: r.description,
      category: r.category,
      priority: r.priority,
      impactPoints: r.impact_points,
      steps: JSON.parse(r.steps_json || '[]'),
      completed: Boolean(r.completed),
      updatedAt: r.updated_at,
    })),
  });
});

app.patch('/api/recommendations/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const completed = req.body?.completed ? 1 : 0;
  const row = db
    .prepare('SELECT * FROM recommendations WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);
  if (!row) {
    return res.status(404).json({ error: 'Recommendation not found.' });
  }
  db.prepare(
    'UPDATE recommendations SET completed = ?, updated_at = datetime(\'now\') WHERE id = ? AND user_id = ?'
  ).run(completed, id, req.user.id);

  return res.json({
    recommendation: {
      id: row.id,
      recKey: row.rec_key,
      title: row.title,
      description: row.description,
      category: row.category,
      priority: row.priority,
      impactPoints: row.impact_points,
      steps: JSON.parse(row.steps_json || '[]'),
      completed: Boolean(completed),
    },
  });
});

// ---------------- REPORTS & PRIVACY-PROTECTED SHARING ----------------

app.get('/api/reports', requireAuth, (req, res) => {
  const dashboard = computeDashboardMetrics(db, req.user.id);
  const scans = db
    .prepare('SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 15')
    .all(req.user.id)
    .map(formatScanRow);
  const recs = db
    .prepare('SELECT * FROM recommendations WHERE user_id = ? ORDER BY id ASC')
    .all(req.user.id)
    .map((r) => ({
      id: r.id,
      title: r.title,
      category: r.category,
      priority: r.priority,
      completed: Boolean(r.completed),
    }));

  res.json({
    summary: {
      overallScore: dashboard.overallScore,
      scoreStatus: dashboard.scoreStatus,
      scoreExplanation: dashboard.scoreExplanation,
      riskDistribution: dashboard.riskDistribution,
      totalRisks:
        dashboard.riskDistribution.high +
        dashboard.riskDistribution.medium +
        dashboard.riskDistribution.low,
    },
    categories: dashboard.categories,
    scans,
    recommendations: recs,
  });
});

app.post('/api/reports/share', requireAuth, (req, res) => {
  const scanId = req.body?.scanId ? Number(req.body.scanId) : null;
  const dashboard = computeDashboardMetrics(db, req.user.id);
  let targetScan = dashboard.latestScan;
  if (scanId) {
    const found = db
      .prepare('SELECT * FROM scans WHERE id = ? AND user_id = ?')
      .get(scanId, req.user.id);
    if (found) targetScan = formatScanRow(found);
  }

  const redactedPayload = {
    generatedAt: new Date().toISOString(),
    subjectMasked: maskIdentifier(req.user.name),
    overallScore: dashboard.overallScore,
    scoreStatus: dashboard.scoreStatus,
    riskDistribution: dashboard.riskDistribution,
    categories: dashboard.categories.map((c) => ({
      title: c.title,
      riskLevel: c.riskLevel,
      riskPercentage: c.riskPercentage,
    })),
    scanSummary: targetScan
      ? {
          targetMasked: maskIdentifier(targetScan.targetName),
          emailMasked: targetScan.targetEmailMasked,
          overallScore: targetScan.overallScore,
          exposureLevel: targetScan.exposureLevel,
          riskCounts: targetScan.riskCounts,
          findingsCount: targetScan.findings.length,
          isSimulated: targetScan.isSimulated,
        }
      : null,
    privacyNotice:
      'All personal identifiers (names, emails, and direct profile URLs) have been redacted in this shared privacy posture snapshot.',
  };

  const shareToken = crypto.randomBytes(12).toString('base64url');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  db.prepare(`
    INSERT INTO shared_reports (user_id, scan_id, share_token, redacted_payload_json, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.user.id, targetScan?.id || null, shareToken, JSON.stringify(redactedPayload), expiresAt);

  return res.status(201).json({
    shareToken,
    expiresAt,
    redactedPayload,
  });
});

app.get('/api/reports/shared/:token', (req, res) => {
  const token = sanitizeText(req.params.token, 64);
  const row = db.prepare('SELECT * FROM shared_reports WHERE share_token = ?').get(token);
  if (!row || new Date(row.expires_at).getTime() < Date.now()) {
    return res.status(404).json({ error: 'Shared privacy report not found or expired.' });
  }
  return res.json({
    expiresAt: row.expires_at,
    report: JSON.parse(row.redacted_payload_json),
  });
});

const distPath = path.resolve(__dirname, '../dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`[API] Digital Footprint & Privacy Risk Analyzer listening on http://localhost:${PORT}`);
});

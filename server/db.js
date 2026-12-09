import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashPassword } from './security.js';
import { runSimulatedScan } from './analyzer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, 'privacy_analyzer.db');
export const db = new DatabaseSync(dbPath);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Analyst',
    two_factor_enabled INTEGER NOT NULL DEFAULT 0,
    consent_default INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reset_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    target_name TEXT NOT NULL,
    target_email_masked TEXT NOT NULL,
    social_urls_json TEXT NOT NULL,
    website_urls_json TEXT NOT NULL,
    consent_accepted INTEGER NOT NULL DEFAULT 1,
    overall_score INTEGER NOT NULL,
    exposure_level TEXT NOT NULL,
    risk_counts_json TEXT NOT NULL,
    findings_json TEXT NOT NULL,
    is_simulated INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS risk_assessments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL UNIQUE,
    answers_json TEXT NOT NULL,
    category_scores_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS social_privacy_configs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    platform TEXT NOT NULL,
    handle TEXT NOT NULL DEFAULT '',
    visibility TEXT NOT NULL,
    personal_info_exposed INTEGER NOT NULL DEFAULT 1,
    location_risk TEXT NOT NULL,
    checklist_json TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, platform),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS recommendations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    rec_key TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    impact_points INTEGER NOT NULL DEFAULT 4,
    steps_json TEXT NOT NULL,
    completed INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(user_id, rec_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS shared_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    scan_id INTEGER,
    share_token TEXT NOT NULL UNIQUE,
    redacted_payload_json TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );
`);

export const DEFAULT_RISK_ANSWERS = {
  publicPhoneOrAddress: 'partial',
  socialVisibility: 'mixed',
  publicProfileIndexing: 'yes',
  passwordReuse: 'some',
  locationTagging: 'sometimes',
  thirdPartyApps: 'many',
  recoveryAudit: 'outdated',
};

export const DEFAULT_SOCIAL_PLATFORMS = [
  {
    platform: 'Instagram',
    handle: '@alex_mercer_demo',
    visibility: 'Public',
    personal_info_exposed: 1,
    location_risk: 'High',
    checklist: [
      { id: 'ig-private', label: 'Switch account from Public to Private', done: false },
      { id: 'ig-activity', label: 'Disable "Show Activity Status"', done: true },
      { id: 'ig-location', label: 'Remove geotags from Story & Reel uploads', done: false },
      { id: 'ig-2fa', label: 'Enable Authenticator App 2FA (disable SMS)', done: false },
    ],
  },
  {
    platform: 'Facebook',
    handle: 'facebook.com/alex.mercer.demo',
    visibility: 'Friends of Friends',
    personal_info_exposed: 1,
    location_risk: 'Medium',
    checklist: [
      { id: 'fb-search', label: 'Disable search engine indexing of profile', done: false },
      { id: 'fb-audience', label: 'Limit past posts to Friends only', done: true },
      { id: 'fb-off', label: 'Clear & disconnect Off-Facebook Activity', done: false },
      { id: 'fb-dob', label: 'Hide birth date, phone number, and hometown', done: false },
    ],
  },
  {
    platform: 'LinkedIn',
    handle: 'linkedin.com/in/alex-mercer-sec',
    visibility: 'Public',
    personal_info_exposed: 0,
    location_risk: 'Low',
    checklist: [
      { id: 'li-photo', label: 'Restrict public profile photo visibility to network', done: true },
      { id: 'li-email', label: 'Hide primary email from 1st-degree downloads', done: true },
      { id: 'li-sessions', label: 'Review active sessions & authorized OAuth apps', done: false },
      { id: 'li-alerts', label: 'Enable passkey or hardware key login', done: false },
    ],
  },
  {
    platform: 'X (Twitter)',
    handle: '@amercer_tech',
    visibility: 'Public',
    personal_info_exposed: 1,
    location_risk: 'Medium',
    checklist: [
      { id: 'x-loc', label: 'Disable precise location sharing on posts', done: true },
      { id: 'x-discover', label: 'Disable discoverability by email and phone', done: false },
      { id: 'x-dm', label: 'Restrict Direct Messages to verified/followed accounts', done: true },
      { id: 'x-grok', label: 'Opt out of public post AI training & personalization', done: false },
    ],
  },
  {
    platform: 'Other Platforms',
    handle: 'github.com/amercer-demo · reddit.com/u/amercer',
    visibility: 'Public',
    personal_info_exposed: 0,
    location_risk: 'Low',
    checklist: [
      { id: 'oth-git', label: 'Enable GitHub private commit email (noreply)', done: true },
      { id: 'oth-reddit', label: 'Hide profile from external search engines', done: false },
      { id: 'oth-alias', label: 'Use unique email aliases for forum accounts', done: false },
      { id: 'oth-dormant', label: 'Deactivate dormant accounts older than 2 years', done: false },
    ],
  },
];

export const DEFAULT_RECOMMENDATIONS = [
  {
    rec_key: 'enable-2fa',
    title: 'Enable Two-Factor Authentication (2FA) Everywhere',
    description:
      'Replace SMS verification with an authenticator app or FIDO2 hardware key on email, banking, and social accounts.',
    category: 'Account Security',
    priority: 'Critical',
    impact_points: 10,
    steps: [
      'Audit primary email and financial accounts first.',
      'Configure an authenticator app (TOTP) or security key.',
      'Store encrypted backup recovery codes offline.',
    ],
  },
  {
    rec_key: 'unique-passwords',
    title: 'Use Unique Passwords via a Password Manager',
    description:
      'Eliminate credential stuffing risk by generating 16+ character unique passphrases for every online service.',
    category: 'Password Hygiene',
    priority: 'Critical',
    impact_points: 10,
    steps: [
      'Install a reputable zero-knowledge password manager.',
      'Replace reused passwords starting with email and cloud storage.',
      'Avoid personal dates, names, or predictable substitutions.',
    ],
  },
  {
    rec_key: 'private-social',
    title: 'Make Social Media Profiles Private',
    description:
      'Restrict public visibility on Instagram, Facebook, and X to prevent OSINT scraping and social engineering.',
    category: 'Social Media',
    priority: 'High',
    impact_points: 8,
    steps: [
      'Set Instagram & Facebook profile visibility to Private / Friends.',
      'Disable phone/email lookup in privacy settings.',
      'Remove public follower/following list exposure where supported.',
    ],
  },
  {
    rec_key: 'limit-personal-info',
    title: 'Avoid Sharing Personal Information Publicly',
    description:
      'Remove home city, birth year, personal phone number, and workplace badges from public bios and portfolios.',
    category: 'Personal Data',
    priority: 'High',
    impact_points: 7,
    steps: [
      'Search your username and inspect public bios.',
      'Strip EXIF metadata from photos before uploading.',
      'Use an alias email for public newsletters and comments.',
    ],
  },
  {
    rec_key: 'disable-location',
    title: 'Disable Unnecessary Location Sharing',
    description:
      'Revoke "Always" location permissions from non-navigation apps and disable automatic photo geotagging.',
    category: 'Location Privacy',
    priority: 'High',
    impact_points: 6,
    steps: [
      'Review OS location permissions and switch apps to "While Using".',
      'Disable camera location tags for social uploads.',
      'Turn off Bluetooth & Wi-Fi background scanning where unused.',
    ],
  },
  {
    rec_key: 'review-app-perms',
    title: 'Review Third-Party OAuth & App Permissions',
    description:
      'Revoke stale "Sign in with Google / Apple / GitHub" tokens and third-party analytics integrations.',
    category: 'Data Sharing',
    priority: 'Medium',
    impact_points: 5,
    steps: [
      'Open Google, Microsoft, and Meta Connected Apps dashboards.',
      'Revoke access for any app unused in the last 90 days.',
      'Prefer email alias signups over federated social logins.',
    ],
  },
  {
    rec_key: 'remove-unused-accounts',
    title: 'Remove Unused Online Accounts',
    description:
      'Dormant accounts increase your breach surface. Close legacy shopping, forum, and trial accounts.',
    category: 'Digital Footprint',
    priority: 'Medium',
    impact_points: 5,
    steps: [
      'Search your inbox for old "Welcome to" registration emails.',
      'Submit account deletion requests under GDPR/CCPA where available.',
      'Unsubscribe and rotate any associated credentials before deletion.',
    ],
  },
  {
    rec_key: 'avoid-suspicious-links',
    title: 'Avoid Suspicious Links & Enable Phishing Protection',
    description:
      'Verify sender domains, enable DNS-level phishing filtering, and hover-inspect shortened URLs before clicking.',
    category: 'Threat Defense',
    priority: 'Medium',
    impact_points: 4,
    steps: [
      'Enable Enhanced Safe Browsing / SmartScreen in your browser.',
      'Use a privacy-respecting DNS resolver with malware blocking.',
      'Never enter credentials from unsolicited SMS or email links.',
    ],
  },
];

export function seedUserWorkspace(userId, { name = 'User', email = 'user@example.com', isDemo = false } = {}) {
  const existingAssessment = db
    .prepare('SELECT id FROM risk_assessments WHERE user_id = ?')
    .get(userId);

  if (!existingAssessment) {
    const answers = isDemo
      ? DEFAULT_RISK_ANSWERS
      : {
          publicPhoneOrAddress: 'partial',
          socialVisibility: 'friends',
          publicProfileIndexing: 'no',
          passwordReuse: 'none',
          locationTagging: 'never',
          thirdPartyApps: 'few',
          recoveryAudit: 'recent',
        };
    db.prepare(
      'INSERT INTO risk_assessments (user_id, answers_json, category_scores_json) VALUES (?, ?, ?)'
    ).run(userId, JSON.stringify(answers), JSON.stringify({}));
  }

  const insertSocial = db.prepare(`
    INSERT OR IGNORE INTO social_privacy_configs
      (user_id, platform, handle, visibility, personal_info_exposed, location_risk, checklist_json)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of DEFAULT_SOCIAL_PLATFORMS) {
    insertSocial.run(
      userId,
      item.platform,
      isDemo ? item.handle : '',
      item.visibility,
      item.personal_info_exposed,
      item.location_risk,
      JSON.stringify(item.checklist)
    );
  }

  const insertRec = db.prepare(`
    INSERT OR IGNORE INTO recommendations
      (user_id, rec_key, title, description, category, priority, impact_points, steps_json, completed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  DEFAULT_RECOMMENDATIONS.forEach((rec, idx) => {
    const completed = isDemo && idx >= 5 ? 1 : 0;
    insertRec.run(
      userId,
      rec.rec_key,
      rec.title,
      rec.description,
      rec.category,
      rec.priority,
      rec.impact_points,
      JSON.stringify(rec.steps),
      completed
    );
  });

  if (isDemo) {
    const scanCount = db
      .prepare('SELECT COUNT(*) as cnt FROM scans WHERE user_id = ?')
      .get(userId).cnt;
    if (scanCount === 0) {
      const scan1 = runSimulatedScan({
        nameOrUsername: name,
        email,
        socialUrls: [
          'https://instagram.com/alex_mercer_demo',
          'https://linkedin.com/in/alex-mercer-sec',
          'https://x.com/amercer_tech',
        ],
        websiteUrls: ['https://alexmercer-portfolio.example'],
      });

      db.prepare(`
        INSERT INTO scans
          (user_id, target_name, target_email_masked, social_urls_json, website_urls_json, consent_accepted, overall_score, exposure_level, risk_counts_json, findings_json, is_simulated, created_at)
        VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, 1, datetime('now', '-2 days'))
      `).run(
        userId,
        scan1.targetName,
        scan1.targetEmailMasked,
        JSON.stringify(scan1.socialUrls),
        JSON.stringify(scan1.websiteUrls),
        scan1.overallScore,
        scan1.exposureLevel,
        JSON.stringify(scan1.riskCounts),
        JSON.stringify(scan1.findings)
      );

      const scan2 = runSimulatedScan({
        nameOrUsername: 'amercer_tech',
        email,
        socialUrls: ['https://github.com/amercer-demo', 'https://x.com/amercer_tech'],
        websiteUrls: [],
      });

      db.prepare(`
        INSERT INTO scans
          (user_id, target_name, target_email_masked, social_urls_json, website_urls_json, consent_accepted, overall_score, exposure_level, risk_counts_json, findings_json, is_simulated, created_at)
        VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, 1, datetime('now', '-3 hours'))
      `).run(
        userId,
        scan2.targetName,
        scan2.targetEmailMasked,
        JSON.stringify(scan2.socialUrls),
        JSON.stringify(scan2.websiteUrls),
        scan2.overallScore,
        scan2.exposureLevel,
        JSON.stringify(scan2.riskCounts),
        JSON.stringify(scan2.findings)
      );
    }
  }
}

export function ensureDemoAccount() {
  const demoEmail = 'demo@sentinelid.sec';
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(demoEmail);
  if (!existing) {
    const res = db
      .prepare(
        'INSERT INTO users (name, email, password_hash, role, two_factor_enabled) VALUES (?, ?, ?, ?, ?)'
      )
      .run('Alex Mercer', demoEmail, hashPassword('Sentinel@2026!'), 'Security Analyst', 1);
    seedUserWorkspace(res.lastInsertRowid, {
      name: 'Alex Mercer',
      email: demoEmail,
      isDemo: true,
    });
  }
}

ensureDemoAccount();

import { maskEmail } from './security.js';

function hashString(input) {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Generates transparent, deterministic heuristic/simulated digital footprint findings
 * from user-submitted inputs. Never scrapes external hosts or queries live breach DBs.
 */
export function runSimulatedScan({ nameOrUsername, email, socialUrls = [], websiteUrls = [] }) {
  const cleanName = (nameOrUsername || 'Anonymous Handle').trim();
  const cleanEmail = (email || '').trim().toLowerCase();
  const domain = cleanEmail.includes('@') ? cleanEmail.split('@')[1] : 'example.com';
  const handleSlug = cleanName.toLowerCase().replace(/[^a-z0-9_.-]/g, '') || 'user';
  const seed = hashString(`${cleanName}|${cleanEmail}|${socialUrls.join(',')}`);

  const findings = [];

  // 1. Handle & username correlation heuristic
  findings.push({
    id: `f-handle-${seed % 1000}`,
    category: 'Public Profile Visibility',
    vector: 'Username Reuse',
    severity: socialUrls.length >= 2 ? 'high' : 'medium',
    title: `Cross-Platform Handle Correlation ("${handleSlug}")`,
    description: `Simulated surface analysis indicates that reusing "${handleSlug}" across ${Math.max(1, socialUrls.length)} public profiles allows automated OSINT correlation across social graphs.`,
    recommendation: 'Use distinct handles for professional, personal, and developer communities.',
    simulated: true,
  });

  // 2. Email provider & alias exposure
  const publicProviders = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];
  const isPublicProvider = publicProviders.includes(domain);
  findings.push({
    id: `f-email-${(seed >> 2) % 1000}`,
    category: 'Personal Information Exposure',
    vector: 'Email Surface',
    severity: isPublicProvider ? 'medium' : 'low',
    title: isPublicProvider
      ? `Primary Consumer Email Pattern (${domain})`
      : `Custom Domain Email Exposure (${domain})`,
    description: isPublicProvider
      ? `Demo check suggests consumer emails are frequently reused for newsletters and retail checkouts, increasing credential-stuffing and spam correlation.`
      : `Custom domain emails expose organization or personal domain ownership in WHOIS/DNS headers if privacy proxy is disabled.`,
    recommendation: 'Adopt randomized email aliases for shopping, newsletters, and secondary logins.',
    simulated: true,
  });

  // 3. Social URLs evaluation
  if (socialUrls.length > 0) {
    findings.push({
      id: `f-social-${(seed >> 4) % 1000}`,
      category: 'Social Media Privacy',
      vector: 'Public Social Graph',
      severity: socialUrls.length >= 3 ? 'high' : 'medium',
      title: `${socialUrls.length} Social Profile URL${socialUrls.length > 1 ? 's' : ''} Indexed`,
      description: `Publicly linked social profiles often expose follower networks, timestamps, bio metadata, and tagged photos to search engines.`,
      recommendation: 'Switch personal accounts to private, hide contact discovery, and audit tagged photos.',
      simulated: true,
    });
  } else {
    findings.push({
      id: `f-social-min-${(seed >> 4) % 1000}`,
      category: 'Social Media Privacy',
      vector: 'Minimal Social Footprint',
      severity: 'low',
      title: 'Minimal Social URL Exposure Provided',
      description: 'No public social URLs were supplied in this scan, reflecting a smaller public social attack surface.',
      recommendation: 'Maintain strict audience controls on any private social profiles you hold.',
      simulated: true,
    });
  }

  // 4. Website / WHOIS / Metadata check (simulated)
  if (websiteUrls.length > 0) {
    findings.push({
      id: `f-web-${(seed >> 6) % 1000}`,
      category: 'Digital Footprint',
      vector: 'Personal Domain & Metadata',
      severity: 'medium',
      title: `Personal Website Metadata & Contact Exposure (${websiteUrls.length} URL${websiteUrls.length > 1 ? 's' : ''})`,
      description: 'Personal websites and portfolios commonly expose contact forms, SSL certificate SANs, and embedded third-party analytics trackers.',
      recommendation: 'Enable WHOIS domain privacy, strip contact phone numbers, and minimize third-party scripts.',
      simulated: true,
    });
  }

  // 5. Location & EXIF awareness
  findings.push({
    id: `f-loc-${(seed >> 8) % 1000}`,
    category: 'Location Sharing',
    vector: 'Media & Check-in Telemetry',
    severity: socialUrls.length >= 2 ? 'medium' : 'low',
    title: 'Potential Geolocation & Routine Inference Risk',
    description: 'Simulated behavioral risk modeling highlights that frequent check-ins or unstripped media uploads can reveal home/work routines.',
    recommendation: 'Disable automatic photo location tagging and avoid real-time check-ins at private locations.',
    simulated: true,
  });

  // 6. Data broker / legacy accounts simulation
  findings.push({
    id: `f-broker-${(seed >> 10) % 1000}`,
    category: 'Data-Sharing Risks',
    vector: 'Third-Party Aggregators',
    severity: seed % 3 === 0 ? 'high' : 'medium',
    title: 'Simulated Data Broker & Third-Party App Propagation',
    description: 'Demo risk model estimates that standard consumer accounts accumulate 12–25 third-party OAuth or marketing data-sharing links over time.',
    recommendation: 'Revoke unused OAuth app permissions and submit opt-out requests to data brokers.',
    simulated: true,
  });

  // 7. Account recovery & 2FA posture
  findings.push({
    id: `f-auth-${(seed >> 12) % 1000}`,
    category: 'Account Security',
    vector: 'Authentication Surface',
    severity: 'low',
    title: 'Credential & Recovery Surface Advisory',
    description: 'Baseline advisory verifying that primary email recovery options and MFA should be isolated from public handles.',
    recommendation: 'Enable hardware/TOTP 2FA and store recovery codes offline.',
    simulated: true,
  });

  const riskCounts = {
    high: findings.filter((f) => f.severity === 'high').length,
    medium: findings.filter((f) => f.severity === 'medium').length,
    low: findings.filter((f) => f.severity === 'low').length,
  };

  const penalty = riskCounts.high * 14 + riskCounts.medium * 7 + riskCounts.low * 2;
  const overallScore = Math.max(22, Math.min(94, 92 - penalty));
  const exposureLevel =
    overallScore >= 75 ? 'Low Exposure' : overallScore >= 50 ? 'Moderate Exposure' : 'High Exposure';

  return {
    targetName: cleanName,
    targetEmailMasked: maskEmail(cleanEmail),
    socialUrls,
    websiteUrls,
    overallScore,
    exposureLevel,
    riskCounts,
    findings,
    isSimulated: true,
  };
}

export function evaluateRiskCategories(answers = {}, socialConfigs = [], twoFactorEnabled = false) {
  const phoneMap = { none: 12, partial: 48, public: 84 };
  const socialMap = { private: 18, friends: 42, mixed: 66, public: 86 };
  const indexMap = { no: 15, unsure: 52, yes: 78 };
  const pwMap = { none: 14, some: 58, frequent: 90 };
  const locMap = { never: 14, sometimes: 50, always: 82 };
  const appMap = { few: 20, moderate: 48, many: 76 };
  const recMap = { recent: 16, outdated: 56, unknown: 80 };

  const publicSocialCount = socialConfigs.filter((s) => s.visibility === 'Public').length;
  const socialChecklistDone = socialConfigs.reduce((acc, s) => {
    const list = Array.isArray(s.checklist) ? s.checklist : [];
    return acc + list.filter((c) => c.done).length;
  }, 0);
  const socialChecklistTotal = Math.max(
    1,
    socialConfigs.reduce((acc, s) => acc + (Array.isArray(s.checklist) ? s.checklist.length : 0), 0)
  );
  const socialChecklistRatio = socialChecklistDone / socialChecklistTotal;

  const personalInfoRisk = phoneMap[answers.publicPhoneOrAddress] ?? 48;
  const rawSocialRisk = socialMap[answers.socialVisibility] ?? 60;
  const socialRisk = Math.max(
    10,
    Math.min(95, Math.round(rawSocialRisk * 0.65 + publicSocialCount * 8 - socialChecklistRatio * 18))
  );
  const publicVisibilityRisk = indexMap[answers.publicProfileIndexing] ?? 52;
  const pwBase = pwMap[answers.passwordReuse] ?? 50;
  const passwordHygieneRisk = Math.max(10, twoFactorEnabled ? pwBase - 12 : pwBase + 8);
  const locationRisk = locMap[answers.locationTagging] ?? 50;
  const dataSharingRisk = appMap[answers.thirdPartyApps] ?? 48;
  const accountSecurityRisk = Math.max(
    12,
    (recMap[answers.recoveryAudit] ?? 50) - (twoFactorEnabled ? 18 : 0)
  );

  const toLevel = (pct) => (pct >= 65 ? 'High' : pct >= 35 ? 'Medium' : 'Low');

  const categories = [
    {
      key: 'personalInfo',
      title: 'Personal Information Exposure',
      riskPercentage: personalInfoRisk,
      riskLevel: toLevel(personalInfoRisk),
      description:
        'Measures exposure of phone numbers, addresses, birth dates, and personal identifiers in public directories and bios.',
      solution:
        'Strip sensitive contact details from public bios, use email aliases, and request removal from data broker indexes.',
    },
    {
      key: 'socialPrivacy',
      title: 'Social Media Privacy Exposure',
      riskPercentage: socialRisk,
      riskLevel: toLevel(socialRisk),
      description:
        'Evaluates audience restrictions, discoverability by email/phone, and third-party tracking across your social accounts.',
      solution:
        'Switch personal social profiles to Private, disable contact-sync discovery, and limit ad personalization.',
    },
    {
      key: 'publicVisibility',
      title: 'Public Profile Visibility',
      riskPercentage: publicVisibilityRisk,
      riskLevel: toLevel(publicVisibilityRisk),
      description:
        'Tracks search engine indexing of handles, public portfolios, and cross-platform username correlation.',
      solution:
        'Opt out of search engine indexing in account settings and separate personal handles from public work profiles.',
    },
    {
      key: 'passwordHygiene',
      title: 'Password Hygiene Assessment',
      riskPercentage: passwordHygieneRisk,
      riskLevel: toLevel(passwordHygieneRisk),
      description:
        'Assesses credential reuse, password length practices, and MFA protection without inspecting actual passwords.',
      solution:
        'Use unique 16+ character passphrases per site via a password manager and enable app or hardware 2FA.',
    },
    {
      key: 'locationSharing',
      title: 'Location-Sharing Exposure',
      riskPercentage: locationRisk,
      riskLevel: toLevel(locationRisk),
      description:
        'Analyzes risk from geotagged photos, live check-ins, and background mobile location permissions.',
      solution:
        'Set app location permissions to "While Using Only" and scrub EXIF GPS metadata before posting media.',
    },
    {
      key: 'dataSharing',
      title: 'Data-Sharing & App Permissions',
      riskPercentage: dataSharingRisk,
      riskLevel: toLevel(dataSharingRisk),
      description:
        'Reflects accumulated third-party OAuth grants, connected mobile apps, and behavioral data brokers.',
      solution:
        'Audit connected apps quarterly and revoke OAuth access for dormant services.',
    },
    {
      key: 'accountSecurity',
      title: 'Account Security & Recovery Posture',
      riskPercentage: accountSecurityRisk,
      riskLevel: toLevel(accountSecurityRisk),
      description:
        'Evaluates two-factor authentication coverage, recovery email isolation, and active session hygiene.',
      solution:
        'Enforce phishing-resistant MFA, secure recovery emails, and terminate stale sessions.',
    },
  ];

  return categories;
}

export function computeDashboardMetrics(db, userId) {
  const user = db
    .prepare('SELECT id, name, email, role, two_factor_enabled FROM users WHERE id = ?')
    .get(userId);

  const assessmentRow = db
    .prepare('SELECT answers_json FROM risk_assessments WHERE user_id = ?')
    .get(userId);
  const answers = assessmentRow ? JSON.parse(assessmentRow.answers_json) : {};

  const socialRows = db
    .prepare('SELECT * FROM social_privacy_configs WHERE user_id = ? ORDER BY id ASC')
    .all(userId);
  const socialConfigs = socialRows.map((row) => ({
    ...row,
    checklist: JSON.parse(row.checklist_json || '[]'),
  }));

  const recs = db
    .prepare('SELECT * FROM recommendations WHERE user_id = ? ORDER BY id ASC')
    .all(userId);

  const scans = db
    .prepare('SELECT * FROM scans WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 10')
    .all(userId);

  const categories = evaluateRiskCategories(
    answers,
    socialConfigs,
    Boolean(user?.two_factor_enabled)
  );

  const avgCategoryRisk =
    categories.reduce((sum, c) => sum + c.riskPercentage, 0) / Math.max(1, categories.length);

  const completedRecBonus = recs
    .filter((r) => r.completed === 1)
    .reduce((sum, r) => sum + Math.round(r.impact_points * 0.45), 0);

  const latestScan = scans[0] ? formatScanRow(scans[0]) : null;
  const scanComponent = latestScan ? latestScan.overallScore : 72;

  const baseSafetyFromCategories = 100 - avgCategoryRisk;
  const overallScore = Math.max(
    18,
    Math.min(98, Math.round(baseSafetyFromCategories * 0.58 + scanComponent * 0.3 + completedRecBonus * 0.45))
  );

  const scoreStatus = overallScore >= 75 ? 'Safe' : overallScore >= 45 ? 'Moderate' : 'High Risk';

  const scoreExplanation =
    scoreStatus === 'Safe'
      ? 'Strong privacy posture. Continue auditing third-party permissions and maintaining unique credentials.'
      : scoreStatus === 'Moderate'
      ? 'Moderate digital exposure detected. Tightening social visibility and completing high-priority actions will raise your score.'
      : 'Elevated privacy exposure detected across public profiles or credentials. Prioritize Critical recommendations immediately.';

  const findCat = (key) => categories.find((c) => c.key === key)?.riskPercentage ?? 45;

  const riskDistribution = {
    low: categories.filter((c) => c.riskLevel === 'Low').length + (latestScan?.riskCounts?.low || 0),
    medium:
      categories.filter((c) => c.riskLevel === 'Medium').length + (latestScan?.riskCounts?.medium || 0),
    high: categories.filter((c) => c.riskLevel === 'High').length + (latestScan?.riskCounts?.high || 0),
  };

  const shortLabels = {
    personalInfo: 'Personal Info',
    socialPrivacy: 'Social Media',
    publicVisibility: 'Public Profile',
    passwordHygiene: 'Password Hygiene',
    locationSharing: 'Location Sharing',
    dataSharing: 'Data Sharing',
    accountSecurity: 'Account Security',
  };

  const categoryBars = categories.map((c) => ({
    name: shortLabels[c.key] || c.title,
    risk: c.riskPercentage,
    safety: 100 - c.riskPercentage,
    level: c.riskLevel,
  }));

  const heatmap = categories.map((c) => ({
    category: c.title.split(' ').slice(0, 2).join(' '),
    publicWeb: Math.min(95, Math.max(10, Math.round(c.riskPercentage * 0.92))),
    socialGraph: Math.min(95, Math.max(10, Math.round(c.riskPercentage * 1.04))),
    metadata: Math.min(95, Math.max(10, Math.round(c.riskPercentage * 0.85))),
    accountAuth: Math.min(
      95,
      Math.max(10, Math.round(c.riskPercentage * (user?.two_factor_enabled ? 0.68 : 1.08)))
    ),
  }));

  const recentActivity = [
    ...scans.slice(0, 4).map((s) => {
      const parsed = formatScanRow(s);
      return {
        id: `scan-${parsed.id}`,
        type: 'scan',
        title: `Footprint Scan: ${parsed.targetName}`,
        subtitle: `${parsed.exposureLevel} · Score ${parsed.overallScore}/100 (Simulated)`,
        severity: parsed.overallScore >= 75 ? 'low' : parsed.overallScore >= 45 ? 'medium' : 'high',
        timestamp: parsed.createdAt,
      };
    }),
    ...recs
      .filter((r) => r.completed === 1)
      .slice(0, 3)
      .map((r) => ({
        id: `rec-${r.id}`,
        type: 'recommendation',
        title: `Completed: ${r.title}`,
        subtitle: `${r.category} · +${r.impact_points} security posture points`,
        severity: 'low',
        timestamp: r.updated_at,
      })),
  ].slice(0, 6);

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      twoFactorEnabled: Boolean(user.two_factor_enabled),
    },
    overallScore,
    scoreStatus,
    scoreExplanation,
    overviewCards: {
      overallPrivacyScore: overallScore,
      digitalExposureLevel:
        avgCategoryRisk >= 60 ? 'High' : avgCategoryRisk >= 35 ? 'Moderate' : 'Low',
      socialMediaExposure: findCat('socialPrivacy'),
      passwordSecurity: 100 - findCat('passwordHygiene'),
      personalInfoExposure: findCat('personalInfo'),
    },
    riskDistribution,
    categoryBars,
    categories,
    heatmap,
    recentActivity,
    latestScan,
    recommendationsSummary: {
      total: recs.length,
      completed: recs.filter((r) => r.completed === 1).length,
    },
  };
}

export function formatScanRow(row) {
  return {
    id: row.id,
    targetName: row.target_name,
    targetEmailMasked: row.target_email_masked,
    socialUrls: JSON.parse(row.social_urls_json || '[]'),
    websiteUrls: JSON.parse(row.website_urls_json || '[]'),
    consentAccepted: Boolean(row.consent_accepted),
    overallScore: row.overall_score,
    exposureLevel: row.exposure_level,
    riskCounts: JSON.parse(row.risk_counts_json || '{"high":0,"medium":0,"low":0}'),
    findings: JSON.parse(row.findings_json || '[]'),
    isSimulated: Boolean(row.is_simulated),
    createdAt: row.created_at,
  };
}

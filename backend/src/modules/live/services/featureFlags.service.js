const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const DEFAULT_FLAGS = [
  {
    key: 'LIVE_STREAMING_ENABLED',
    enabled: true,
    description: 'Enables creator live streaming studio and viewer playback.',
    requiresLegalApproval: false
  },
  {
    key: 'FREE_GAMES_ENABLED',
    enabled: true,
    description: 'Enables free-to-play social mini-games in Play Zone (zero wagering).',
    requiresLegalApproval: false
  },
  {
    key: 'CHALLENGES_ENABLED',
    enabled: true,
    description: 'Enables Challenge Arena with transparent criteria and non-cash recognition.',
    requiresLegalApproval: false
  },
  {
    key: 'CREATOR_CONTRACT_PAYMENTS_ENABLED',
    enabled: true,
    description: 'Enables contracted creator service compensation, deliverables, and invoicing.',
    requiresLegalApproval: false
  },
  {
    key: 'SPONSOR_REWARDS_ENABLED',
    enabled: true,
    description: 'Enables approved non-monetary sponsor rewards and digital certificates.',
    requiresLegalApproval: false
  },
  {
    key: 'CASH_PRIZES_ENABLED',
    enabled: false,
    description: 'LOCKED: Game-linked cash or monetary prizes are prohibited under Indian Online Gaming law (2025/2026) without documented legal counsel clearance.',
    requiresLegalApproval: true
  }
];

async function ensureDefaultFlags() {
  for (const flag of DEFAULT_FLAGS) {
    await prisma.featureFlag.upsert({
      where: { key: flag.key },
      update: {},
      create: flag
    });
  }
}

async function getAllFlags() {
  await ensureDefaultFlags();
  return prisma.featureFlag.findMany({ orderBy: { key: 'asc' } });
}

async function isFlagEnabled(key) {
  if (key === 'CASH_PRIZES_ENABLED' && process.env.ALLOW_LEGAL_CASH_PRIZES !== 'true') {
    return false;
  }
  const flag = await prisma.featureFlag.findUnique({ where: { key } });
  if (!flag) {
    const def = DEFAULT_FLAGS.find((f) => f.key === key);
    return def ? def.enabled : false;
  }
  return flag.enabled;
}

async function updateFlag(key, enabled, actorId, legalApprovalRef) {
  const existing = await prisma.featureFlag.findUnique({ where: { key } });
  if (!existing) {
    throw new Error(`Unknown feature flag: ${key}`);
  }

  // Hard legal lock: administrators cannot enable CASH_PRIZES_ENABLED from UI
  if (key === 'CASH_PRIZES_ENABLED' && enabled) {
    if (process.env.ALLOW_LEGAL_CASH_PRIZES !== 'true' || !legalApprovalRef) {
      throw new Error(
        'COMPLIANCE_LOCK: CASH_PRIZES_ENABLED cannot be enabled without documented Indian legal counsel approval and controlled backend release configuration.'
      );
    }
  }

  const updated = await prisma.featureFlag.update({
    where: { key },
    data: {
      enabled: Boolean(enabled),
      updatedBy: actorId || null,
      legalApprovalRef: legalApprovalRef || existing.legalApprovalRef
    }
  });

  await prisma.adminAuditLog.create({
    data: {
      actorId: actorId || null,
      action: 'FEATURE_FLAG_UPDATED',
      targetType: 'FeatureFlag',
      targetId: key,
      details: JSON.stringify({ enabled: Boolean(enabled), legalApprovalRef: legalApprovalRef || null })
    }
  });

  return updated;
}

const requireFlag = (key) => async (req, res, next) => {
  try {
    const active = await isFlagEnabled(key);
    if (!active) {
      return res.status(403).json({
        success: false,
        code: 'FEATURE_DISABLED',
        message: `Feature ${key} is currently disabled by platform compliance or configuration.`
      });
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  DEFAULT_FLAGS,
  ensureDefaultFlags,
  getAllFlags,
  isFlagEnabled,
  updateFlag,
  requireFlag
};

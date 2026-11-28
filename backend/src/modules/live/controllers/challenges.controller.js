const { PrismaClient } = require('@prisma/client');
const { isFlagEnabled } = require('../services/featureFlags.service');

const prisma = new PrismaClient();

const ALLOWED_REWARD_TYPES = ['DIGITAL_BADGE', 'CERTIFICATE', 'RECOGNITION', 'SPONSOR_NON_CASH'];

exports.listChallenges = async (req, res) => {
  try {
    const { category, status } = req.query;
    const where = {};
    if (category && category !== 'ALL') where.category = String(category);
    if (status && status !== 'ALL') where.status = String(status);

    const challenges = await prisma.challenge.findMany({
      where,
      orderBy: [{ isFeatured: 'desc' }, { startDate: 'desc' }],
      include: {
        host: { select: { id: true, fullName: true, handle: true, avatarUrl: true, isVerified: true } },
        _count: { select: { participants: true, submissions: true } }
      }
    });

    res.json({ success: true, challenges });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getChallengeDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const challenge = await prisma.challenge.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        host: { select: { id: true, fullName: true, handle: true, avatarUrl: true, isVerified: true } },
        results: {
          orderBy: { rank: 'asc' },
          include: { user: { select: { id: true, fullName: true, handle: true, avatarUrl: true } } }
        },
        _count: { select: { participants: true, submissions: true } }
      }
    });

    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge not found.' });
    }

    let joined = false;
    let mySubmission = null;
    if (req.user?.id) {
      const p = await prisma.challengeParticipant.findUnique({
        where: { challengeId_userId: { challengeId: challenge.id, userId: req.user.id } }
      });
      joined = Boolean(p);
      mySubmission = await prisma.challengeSubmission.findFirst({
        where: { challengeId: challenge.id, userId: req.user.id },
        orderBy: { createdAt: 'desc' }
      });
    }

    res.json({ success: true, challenge, joined, mySubmission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createChallenge = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      startDate,
      endDate,
      resultDate,
      eligibility,
      rules,
      evaluationCriteria,
      rewardType,
      rewardTitle,
      isCashPrize
    } = req.body;

    const cashAllowed = await isFlagEnabled('CASH_PRIZES_ENABLED');
    if (isCashPrize || !ALLOWED_REWARD_TYPES.includes(rewardType || 'DIGITAL_BADGE')) {
      if (!cashAllowed) {
        return res.status(403).json({
          success: false,
          message: 'Cash prizes are disabled under Indian Online Gaming compliance. Select a non-cash reward type.'
        });
      }
    }

    if (!title || !description || !startDate || !endDate || !rules || !evaluationCriteria) {
      return res.status(400).json({ success: false, message: 'Missing required challenge fields.' });
    }

    const slug = `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}-${Date.now().toString(36)}`;

    const challenge = await prisma.challenge.create({
      data: {
        slug,
        title: String(title).trim(),
        description: String(description).trim(),
        category: category || 'COMMUNITY',
        hostId: req.user.id,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        resultDate: resultDate ? new Date(resultDate) : null,
        eligibility: eligibility || 'Open to all verified Elvooriq accounts. Free entry.',
        rules: String(rules).trim(),
        evaluationCriteria: String(evaluationCriteria).trim(),
        rewardType: rewardType || 'DIGITAL_BADGE',
        rewardTitle: rewardTitle || 'Official Digital Badge & Certificate',
        status: 'OPEN'
      }
    });

    res.status(201).json({ success: true, challenge });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.joinChallenge = async (req, res) => {
  try {
    const { id } = req.params;
    const challenge = await prisma.challenge.findUnique({ where: { id } });
    if (!challenge || !['OPEN', 'IN_PROGRESS'].includes(challenge.status)) {
      return res.status(400).json({ success: false, message: 'Challenge is not open for participation.' });
    }

    await prisma.challengeParticipant.upsert({
      where: { challengeId_userId: { challengeId: id, userId: req.user.id } },
      update: {},
      create: { challengeId: id, userId: req.user.id }
    });

    const ach = await prisma.achievement.findUnique({ where: { slug: 'challenge-entrant' } });
    if (ach) {
      await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId: req.user.id, achievementId: ach.id } },
        update: {},
        create: { userId: req.user.id, achievementId: ach.id, sourceType: 'CHALLENGE', sourceId: id }
      });
    }

    res.json({ success: true, joined: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.submitEntry = async (req, res) => {
  try {
    const { id } = req.params;
    const { entryTitle, entryUrl, entryNotes } = req.body;
    if (!entryTitle) {
      return res.status(400).json({ success: false, message: 'Entry title is required.' });
    }

    const participant = await prisma.challengeParticipant.findUnique({
      where: { challengeId_userId: { challengeId: id, userId: req.user.id } }
    });
    if (!participant) {
      await prisma.challengeParticipant.create({ data: { challengeId: id, userId: req.user.id } });
    }

    const submission = await prisma.challengeSubmission.create({
      data: {
        challengeId: id,
        userId: req.user.id,
        entryTitle: String(entryTitle).trim(),
        entryUrl: entryUrl ? String(entryUrl).trim() : null,
        entryNotes: entryNotes ? String(entryNotes).trim() : null
      }
    });

    res.status(201).json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.evaluateSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { score, status, evaluationNotes } = req.body;

    const updated = await prisma.challengeSubmission.update({
      where: { id: submissionId },
      data: {
        score: score !== undefined ? Number(score) : undefined,
        status: status || 'APPROVED',
        evaluatedBy: req.user.id,
        evaluationNotes: evaluationNotes || null
      }
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: req.user.id,
        action: 'CHALLENGE_SUBMISSION_EVALUATED',
        targetType: 'ChallengeSubmission',
        targetId: submissionId,
        details: JSON.stringify({ score: updated.score, status: updated.status })
      }
    });

    res.json({ success: true, submission: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.publishResults = async (req, res) => {
  try {
    const { id } = req.params;
    const submissions = await prisma.challengeSubmission.findMany({
      where: { challengeId: id, status: 'APPROVED', score: { not: null } },
      orderBy: { score: 'desc' },
      take: 10
    });

    const reward = await prisma.reward.create({
      data: {
        challengeId: id,
        title: 'Challenge Recognition Award',
        rewardType: 'DIGITAL_BADGE',
        isCash: false
      }
    });

    for (let idx = 0; idx < submissions.length; idx++) {
      const sub = submissions[idx];
      await prisma.challengeResult.upsert({
        where: { challengeId_userId: { challengeId: id, userId: sub.userId } },
        update: { rank: idx + 1, score: sub.score || 0 },
        create: { challengeId: id, userId: sub.userId, rank: idx + 1, score: sub.score || 0 }
      });

      await prisma.rewardApproval.create({
        data: {
          rewardId: reward.id,
          userId: sub.userId,
          status: 'PENDING',
          notes: `Rank #${idx + 1} in challenge ${id}`
        }
      });
    }

    await prisma.challenge.update({ where: { id }, data: { status: 'COMPLETED' } });

    res.json({ success: true, publishedCount: submissions.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.disputeSubmission = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const { disputeNotes } = req.body;
    const existing = await prisma.challengeSubmission.findUnique({ where: { id: submissionId } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'You can only dispute your own submission.' });
    }

    const updated = await prisma.challengeSubmission.update({
      where: { id: submissionId },
      data: { disputeStatus: 'OPEN', disputeNotes: disputeNotes || 'Requested review.' }
    });

    res.json({ success: true, submission: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

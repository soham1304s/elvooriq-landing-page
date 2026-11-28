const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Curated server-side question & puzzle banks (never trusted from client)
const QUIZ_BANK = [
  { id: 'q1', prompt: 'What does bitrate primarily affect in a live broadcast?', options: ['Video & audio detail clarity', 'Microphone stand height', 'Browser bookmark count', 'Domain DNS TTL'], answerIndex: 0 },
  { id: 'q2', prompt: 'Which audio practice prevents echo during a two-person remote stream?', options: ['Using closed-back headphones', 'Maximizing speaker volume', 'Disabling noise gate', 'Recording at 8kHz'], answerIndex: 0 },
  { id: 'q3', prompt: 'In Elvooriq creator agreements, who retains content & likeness IP?', options: ['The creator (100%)', 'Only the sponsor', 'Public domain', 'Randomly assigned'], answerIndex: 0 },
  { id: 'q4', prompt: 'Which lighting setup separates a creator cleanly from their background?', options: ['Three-point lighting (key, fill, hair/rim)', 'Single overhead ceiling bulb', 'Monitor glare only', 'Backlit window'], answerIndex: 0 },
  { id: 'q5', prompt: 'What is the recommended keyframe interval for most RTMP live encoders?', options: ['2 seconds', '30 seconds', '0.1 seconds', '120 seconds'], answerIndex: 0 },
  { id: 'q6', prompt: 'Why should creators include audience demographics in a media kit?', options: ['Helps brands evaluate audience fit', 'Required by HTML5 video', 'Increases CPU clock speed', 'Replaces tax invoicing'], answerIndex: 0 },
  { id: 'q7', prompt: 'What should a live moderator do first when spam floods stream chat?', options: ['Enable slow mode / mute offending accounts', 'Delete the stream permanently', 'Share private user emails', 'Disable video output'], answerIndex: 0 }
];

const TRIVIA_BANK = [
  { id: 't1', prompt: 'Which protocol enables sub-second browser-to-browser live media transport?', options: ['WebRTC', 'FTP', 'SMTP', 'POP3'], answerIndex: 0 },
  { id: 't2', prompt: 'What document defines deliverables, timelines, and fee terms for a brand campaign?', options: ['Written Creator Statement of Work / Contract', 'Browser cookie', 'CSS stylesheet', 'Robots.txt'], answerIndex: 0 },
  { id: 't3', prompt: 'Why is server-side score validation essential for community leaderboards?', options: ['Prevents client-side score tampering', 'Makes fonts larger', 'Compresses PNG images', 'Speeds up DNS'], answerIndex: 0 },
  { id: 't4', prompt: 'Which Indian law framework prohibits online money games and wagering?', options: ['Promotion and Regulation of Online Gaming Act, 2025 & Rules, 2026', 'Copyright Act 1957', 'Motor Vehicles Act', 'Factories Act'], answerIndex: 0 },
  { id: 't5', prompt: 'What is a key benefit of OBS scenes during a live show?', options: ['Instant switching between camera, screen, and intermission', 'Automatic bank transfers', 'Unlimited ISP bandwidth', 'Hardware GPU overclocking'], answerIndex: 0 }
];

const WORD_BANK = [
  { id: 'w1', word: 'BROADCAST', hint: 'Transmitting live video or audio to an audience' },
  { id: 'w2', word: 'CREATOR', hint: 'Person producing original digital content' },
  { id: 'w3', word: 'AUDIENCE', hint: 'Community watching and interacting with a stream' },
  { id: 'w4', word: 'MICROPHONE', hint: 'Essential hardware for crisp vocal clarity' },
  { id: 'w5', word: 'MODERATOR', hint: 'Trusted helper keeping live chat welcoming and safe' },
  { id: 'w6', word: 'SPONSOR', hint: 'Brand partner collaborating under a written brief' },
  { id: 'w7', word: 'LIGHTING', hint: 'Key visual element for studio-grade camera quality' }
];

function scrambleWord(word) {
  const chars = word.split('');
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  const scrambled = chars.join('');
  return scrambled === word ? chars.reverse().join('') : scrambled;
}

function pickRandom(arr, count) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

async function awardAchievement(userId, slug, sourceType, sourceId) {
  const ach = await prisma.achievement.findUnique({ where: { slug } });
  if (!ach) return;
  await prisma.userAchievement.upsert({
    where: { userId_achievementId: { userId, achievementId: ach.id } },
    update: {},
    create: { userId, achievementId: ach.id, sourceType, sourceId }
  });
}

exports.listGames = async (req, res) => {
  try {
    const games = await prisma.game.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
      include: {
        _count: { select: { scores: true } }
      }
    });

    let personalBests = {};
    if (req.user?.id) {
      const myScores = await prisma.gameScore.groupBy({
        by: ['gameId'],
        where: { userId: req.user.id },
        _max: { score: true }
      });
      for (const row of myScores) {
        personalBests[row.gameId] = row._max.score || 0;
      }
    }

    res.json({
      success: true,
      freeToPlayOnly: true,
      games: games.map((g) => ({
        ...g,
        personalBest: personalBests[g.id] || 0
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.startGameSession = async (req, res) => {
  try {
    const { slug } = req.params;
    const { streamSessionId, teamName } = req.body || {};
    const userId = req.user.id;

    const game = await prisma.game.findUnique({ where: { slug } });
    if (!game || !game.isActive) {
      return res.status(404).json({ success: false, message: 'Game not found or inactive.' });
    }

    // Rate limit: max 10 sessions per user per 5 minutes
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const recentCount = await prisma.gameSession.count({
      where: { userId, startedAt: { gte: fiveMinAgo } }
    });
    if (recentCount >= 10) {
      return res.status(429).json({
        success: false,
        message: 'Rate limit reached. Please wait a few minutes before starting another session.'
      });
    }

    let serverPayload = {};
    let clientPayload = {};

    if (slug === 'quick-quiz' || slug === 'team-challenge') {
      const picked = pickRandom(QUIZ_BANK, 5);
      serverPayload = { questions: picked.map((q) => ({ id: q.id, answerIndex: q.answerIndex })) };
      clientPayload = {
        questions: picked.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options }))
      };
    } else if (slug === 'creator-trivia') {
      const picked = pickRandom(TRIVIA_BANK, 5);
      serverPayload = { questions: picked.map((q) => ({ id: q.id, answerIndex: q.answerIndex })) };
      clientPayload = {
        questions: picked.map((q) => ({ id: q.id, prompt: q.prompt, options: q.options }))
      };
    } else if (slug === 'word-challenge') {
      const picked = pickRandom(WORD_BANK, 5);
      serverPayload = { words: picked.map((w) => ({ id: w.id, word: w.word })) };
      clientPayload = {
        words: picked.map((w) => ({ id: w.id, scrambled: scrambleWord(w.word), hint: w.hint, length: w.word.length }))
      };
    } else if (slug === 'reaction-challenge') {
      serverPayload = { rounds: 5, minHumanMs: 90, maxHumanMs: 3000 };
      clientPayload = { rounds: 5 };
    }

    const serverToken = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5-minute session expiry

    const session = await prisma.gameSession.create({
      data: {
        gameId: game.id,
        userId,
        streamSessionId: streamSessionId || null,
        teamName: slug === 'team-challenge' ? teamName || 'Team Persimmon' : null,
        serverToken,
        questionsPayload: JSON.stringify(serverPayload),
        expiresAt
      }
    });

    res.status(201).json({
      success: true,
      sessionId: session.id,
      serverToken,
      expiresAt,
      game: { id: game.id, slug: game.slug, title: game.title, rules: game.rules },
      payload: clientPayload
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.submitGameResult = async (req, res) => {
  try {
    const { slug } = req.params;
    const { sessionId, serverToken, answers, reactionTimesMs } = req.body || {};
    const userId = req.user.id;

    if (!sessionId || !serverToken) {
      return res.status(400).json({ success: false, message: 'sessionId and serverToken are required.' });
    }

    const session = await prisma.gameSession.findUnique({
      where: { id: sessionId },
      include: { game: true }
    });

    if (!session || session.userId !== userId || session.game.slug !== slug) {
      return res.status(404).json({ success: false, message: 'Valid game session not found.' });
    }
    if (session.serverToken !== serverToken) {
      return res.status(403).json({ success: false, message: 'Invalid session token.' });
    }
    if (session.status !== 'ACTIVE') {
      return res.status(409).json({ success: false, message: 'Game session has already been completed or expired.' });
    }

    const now = new Date();
    if (now > new Date(session.expiresAt)) {
      await prisma.gameSession.update({ where: { id: sessionId }, data: { status: 'EXPIRED' } });
      return res.status(410).json({ success: false, message: 'Game session expired.' });
    }

    const durationMs = Math.max(500, now - new Date(session.startedAt));
    const serverData = JSON.parse(session.questionsPayload || '{}');

    let correctCount = 0;
    let totalCount = 5;
    let score = 0;
    let accuracy = 0;

    if (slug === 'quick-quiz' || slug === 'creator-trivia' || slug === 'team-challenge') {
      const qs = serverData.questions || [];
      totalCount = qs.length || 1;
      for (const q of qs) {
        if (answers && Number(answers[q.id]) === q.answerIndex) {
          correctCount++;
        }
      }
      accuracy = Math.round((correctCount / totalCount) * 100);
      const timeBonus = Math.max(0, Math.round((90000 - Math.min(durationMs, 90000)) / 450));
      score = Math.min(session.game.maxScorePerSession, correctCount * 160 + (correctCount > 0 ? timeBonus : 0));
    } else if (slug === 'word-challenge') {
      const words = serverData.words || [];
      totalCount = words.length || 1;
      for (const w of words) {
        const guess = answers && answers[w.id] ? String(answers[w.id]).trim().toUpperCase() : '';
        if (guess === w.word) {
          correctCount++;
        }
      }
      accuracy = Math.round((correctCount / totalCount) * 100);
      const timeBonus = Math.max(0, Math.round((120000 - Math.min(durationMs, 120000)) / 600));
      score = Math.min(session.game.maxScorePerSession, correctCount * 160 + (correctCount > 0 ? timeBonus : 0));
    } else if (slug === 'reaction-challenge') {
      const times = Array.isArray(reactionTimesMs) ? reactionTimesMs.map(Number) : [];
      if (times.length !== 5 || times.some((t) => Number.isNaN(t) || t < 90 || t > 5000)) {
        await prisma.gameSession.update({ where: { id: sessionId }, data: { status: 'REJECTED' } });
        return res.status(400).json({
          success: false,
          message: 'Anti-cheat validation failed: reaction timings out of human bounds.'
        });
      }
      const avgMs = times.reduce((a, b) => a + b, 0) / times.length;
      accuracy = 100;
      score = Math.max(100, Math.min(1000, Math.round(1150 - avgMs * 1.4)));
    }

    await prisma.gameSession.update({
      where: { id: sessionId },
      data: { status: 'COMPLETED', completedAt: now }
    });

    const savedScore = await prisma.gameScore.create({
      data: {
        gameSessionId: sessionId,
        gameId: session.gameId,
        userId,
        score,
        accuracy,
        durationMs,
        teamName: session.teamName,
        verified: true
      }
    });

    // Award badges based on verified server-side performance
    await awardAchievement(userId, 'first-play', 'GAME', sessionId);
    if (slug === 'quick-quiz' && score >= 800) await awardAchievement(userId, 'quiz-ace', 'GAME', sessionId);
    if (slug === 'word-challenge' && accuracy === 100) await awardAchievement(userId, 'word-craft', 'GAME', sessionId);
    if (slug === 'reaction-challenge' && score >= 700) await awardAchievement(userId, 'reflex-pro', 'GAME', sessionId);
    if (slug === 'team-challenge') await awardAchievement(userId, 'team-contributor', 'GAME', sessionId);

    res.json({
      success: true,
      result: {
        score: savedScore.score,
        accuracy: savedScore.accuracy,
        durationMs: savedScore.durationMs,
        teamName: savedScore.teamName,
        verified: true
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getLeaderboards = async (req, res) => {
  try {
    const { gameSlug, period } = req.query;
    let dateFilter = undefined;
    if (period === 'daily') {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      dateFilter = { gte: start };
    } else if (period === 'weekly') {
      dateFilter = { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) };
    }

    const where = { verified: true };
    if (dateFilter) where.createdAt = dateFilter;
    if (gameSlug && gameSlug !== 'ALL') {
      where.game = { slug: String(gameSlug) };
    }

    const topScores = await prisma.gameScore.findMany({
      where,
      orderBy: [{ score: 'desc' }, { durationMs: 'asc' }],
      take: 25,
      include: {
        user: { select: { id: true, fullName: true, handle: true, avatarUrl: true, isVerified: true } },
        game: { select: { slug: true, title: true } }
      }
    });

    const teamAgg = await prisma.gameScore.groupBy({
      by: ['teamName'],
      where: { teamName: { not: null }, verified: true },
      _sum: { score: true },
      _count: { id: true }
    });

    res.json({
      success: true,
      entries: topScores,
      teams: teamAgg
        .map((t) => ({ teamName: t.teamName, totalScore: t._sum.score || 0, sessions: t._count.id }))
        .sort((a, b) => b.totalScore - a.totalScore)
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

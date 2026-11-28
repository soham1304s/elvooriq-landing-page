const { PrismaClient } = require('@prisma/client');
const { ensureDefaultFlags } = require('./featureFlags.service');

const prisma = new PrismaClient();

const DEFAULT_GAMES = [
  {
    slug: 'quick-quiz',
    title: 'Quick Quiz',
    category: 'QUIZ',
    description: 'Fast-paced 5-question multiple-choice sprint covering creator craft, digital media, and general knowledge.',
    rules: 'Free to play. Answer 5 timed questions within 90 seconds. Accuracy and remaining time determine your verified score.',
    maxScorePerSession: 1000
  },
  {
    slug: 'word-challenge',
    title: 'Word Challenge',
    category: 'WORD',
    description: 'Unscramble creator and studio vocabulary terms before the clock runs out.',
    rules: 'Free to play. Solve 5 scrambled words within 120 seconds. Server validates exact answers and completion speed.',
    maxScorePerSession: 1000
  },
  {
    slug: 'creator-trivia',
    title: 'Creator Trivia',
    category: 'TRIVIA',
    description: 'Test your knowledge of live streaming workflows, audio setups, brand briefs, and creator rights.',
    rules: 'Free to play. Answer 5 curated creator-economy trivia questions. Earn community leaderboard points and badges.',
    maxScorePerSession: 1000
  },
  {
    slug: 'reaction-challenge',
    title: 'Reaction Challenge',
    category: 'REFLEX',
    description: 'Measure your visual reflex speed across 5 randomized target signals.',
    rules: 'Free to play. Click only when the signal turns Persimmon. Anti-cheat rejects impossibly fast (<90ms) automated clicks.',
    maxScorePerSession: 1000
  },
  {
    slug: 'team-challenge',
    title: 'Team Challenge',
    category: 'TEAM',
    description: 'Join Team Persimmon, Team Lavender, or Team Sage to contribute points toward shared community milestones.',
    rules: 'Free to play. Select a community team and complete the 5-question collaborative sprint. Scores aggregate to your team.',
    maxScorePerSession: 1000
  }
];

const DEFAULT_ACHIEVEMENTS = [
  {
    slug: 'first-play',
    title: 'First Play Zone Entry',
    description: 'Completed your first verified free game session on Elvooriq Live.',
    badgeIcon: 'Gamepad2',
    category: 'GAMES'
  },
  {
    slug: 'quiz-ace',
    title: 'Quick Quiz Ace',
    description: 'Scored 800+ points in Quick Quiz.',
    badgeIcon: 'Zap',
    category: 'GAMES'
  },
  {
    slug: 'word-craft',
    title: 'Wordsmith',
    description: 'Completed Word Challenge with 100% accuracy.',
    badgeIcon: 'Sparkles',
    category: 'GAMES'
  },
  {
    slug: 'reflex-pro',
    title: 'Sharp Reflexes',
    description: 'Averaged under 320ms reaction time in Reaction Challenge.',
    badgeIcon: 'Target',
    category: 'GAMES'
  },
  {
    slug: 'team-contributor',
    title: 'Community Team Player',
    description: 'Contributed verified points in a Team Challenge session.',
    badgeIcon: 'Users',
    category: 'TEAM'
  },
  {
    slug: 'challenge-entrant',
    title: 'Arena Challenger',
    description: 'Joined an official Challenge Arena event.',
    badgeIcon: 'Trophy',
    category: 'CHALLENGES'
  },
  {
    slug: 'live-broadcaster',
    title: 'Live Broadcaster',
    description: 'Started a live broadcast on Elvooriq Live Studio.',
    badgeIcon: 'Radio',
    category: 'STREAMING'
  }
];

const DEFAULT_CHALLENGES = [
  {
    slug: 'creator-setup-2026',
    title: '2026 Studio Setup & Audio Clarity Showcase',
    description: 'Share a short walkthrough of your practical desk, lighting, or microphone workflow for live streaming.',
    category: 'CREATIVE',
    startDate: new Date('2026-11-01T00:00:00Z'),
    endDate: new Date('2026-12-31T23:59:59Z'),
    resultDate: new Date('2027-01-07T18:00:00Z'),
    eligibility: 'Open to all registered Elvooriq members aged 18+. Free entry.',
    rules: 'Submit a link to your original walkthrough clip or notes. No stock or third-party re-uploads.',
    evaluationCriteria: 'Audio clarity (40%), lighting composition (30%), practical repeatability for new creators (30%).',
    rewardType: 'DIGITAL_BADGE',
    rewardTitle: 'Verified Studio Craft Badge & Official Certificate',
    status: 'OPEN',
    isFeatured: true
  },
  {
    slug: 'community-quiz-cup',
    title: 'Elvooriq Community Quiz Cup',
    description: 'Compete in free-to-play Quick Quiz and Creator Trivia rounds to earn top community recognition.',
    category: 'QUIZ',
    startDate: new Date('2026-11-15T00:00:00Z'),
    endDate: new Date('2026-12-20T23:59:59Z'),
    resultDate: new Date('2026-12-22T18:00:00Z'),
    eligibility: 'Open to all verified accounts. 100% free participation.',
    rules: 'Play Quick Quiz or Creator Trivia in the Play Zone. Top verified cumulative scores qualify.',
    evaluationCriteria: 'Server-verified accuracy and completion speed.',
    rewardType: 'CERTIFICATE',
    rewardTitle: 'Digital Trophy, Profile Recognition & Certificate',
    status: 'OPEN',
    isFeatured: true
  },
  {
    slug: 'live-format-pilot',
    title: 'Interactive Live Format Pilot',
    description: 'Design a 20-minute interactive audience Q&A or co-stream format with clear moderation guidelines.',
    category: 'CREATOR',
    startDate: new Date('2026-11-20T00:00:00Z'),
    endDate: new Date('2027-01-15T23:59:59Z'),
    resultDate: new Date('2027-01-20T18:00:00Z'),
    eligibility: 'Open to approved creators on Elvooriq.',
    rules: 'Submit your run-of-show outline and community engagement prompt.',
    evaluationCriteria: 'Audience participation design (50%), safety & moderation clarity (25%), originality (25%).',
    rewardType: 'RECOGNITION',
    rewardTitle: 'Featured Creator Spotlight & Digital Badge',
    status: 'OPEN',
    isFeatured: false
  }
];

async function seedElvooriqLive() {
  try {
    await ensureDefaultFlags();

    for (const game of DEFAULT_GAMES) {
      await prisma.game.upsert({
        where: { slug: game.slug },
        update: {
          title: game.title,
          category: game.category,
          description: game.description,
          rules: game.rules,
          maxScorePerSession: game.maxScorePerSession
        },
        create: game
      });
    }

    for (const ach of DEFAULT_ACHIEVEMENTS) {
      await prisma.achievement.upsert({
        where: { slug: ach.slug },
        update: {
          title: ach.title,
          description: ach.description,
          badgeIcon: ach.badgeIcon,
          category: ach.category
        },
        create: ach
      });
    }

    for (const ch of DEFAULT_CHALLENGES) {
      await prisma.challenge.upsert({
        where: { slug: ch.slug },
        update: {},
        create: ch
      });
    }

    console.log('✅ ELVOORIQ LIVE flags, games, achievements, and challenges seeded');
  } catch (err) {
    console.warn('⚠️ ELVOORIQ LIVE seed warning:', err.message);
  }
}

module.exports = { seedElvooriqLive };

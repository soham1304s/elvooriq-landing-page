const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { getSecret } = require('../../../config/secrets');
const { getAllFlags } = require('../services/featureFlags.service');
const streamService = require('../services/stream.service');
const youtubeService = require('../services/youtube.service');

const prisma = new PrismaClient();

const STREAM_CATEGORIES = [
  'Creator Talk & Q&A',
  'Live Music & Art',
  'Tech & Studio Craft',
  'Interactive Trivia',
  'Lifestyle & Wellness',
  'Co-Working & Study',
  'Community Events'
];

// =========================================================================
// PUBLIC DISCOVERY & STREAM VIEWING (REAL DB DATA ONLY)
// =========================================================================

exports.getPublicConfig = async (req, res) => {
  try {
    const flags = await getAllFlags();
    const flagMap = {};
    for (const f of flags) {
      flagMap[f.key] = f.enabled;
    }
    res.json({
      success: true,
      flags: flagMap,
      categories: STREAM_CATEGORIES,
      compliance: {
        jurisdiction: 'India (Promotion and Regulation of Online Gaming Act, 2025 & Rules, 2026)',
        cashPrizesEnabled: false,
        freeToPlayOnly: true
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.discover = async (req, res) => {
  try {
    const { category, q } = req.query;

    const liveWhere = { status: 'live', visibility: 'public' };
    if (category && category !== 'ALL') liveWhere.category = category;
    if (q) {
      liveWhere.OR = [
        { title: { contains: String(q), mode: 'insensitive' } },
        { description: { contains: String(q), mode: 'insensitive' } }
      ];
    }

    const [liveStreams, scheduledStreams, pastStreams, creators, featuredChallenges] = await Promise.all([
      prisma.liveSession.findMany({
        where: liveWhere,
        orderBy: [{ viewerCount: 'desc' }, { startTime: 'desc' }],
        take: 24,
        include: {
          user: {
            select: {
              id: true,
              fullName: true,
              handle: true,
              avatarUrl: true,
              niche: true,
              isVerified: true
            }
          }
        }
      }),
      prisma.scheduledStream.findMany({
        where: { status: 'scheduled', scheduledFor: { gte: new Date(Date.now() - 3600000) } },
        orderBy: { scheduledFor: 'asc' },
        take: 12,
        include: {
          user: {
            select: { id: true, fullName: true, handle: true, avatarUrl: true, niche: true, isVerified: true }
          }
        }
      }),
      prisma.liveSession.findMany({
        where: { status: 'ended', visibility: 'public' },
        orderBy: { endTime: 'desc' },
        take: 12,
        include: {
          user: {
            select: { id: true, fullName: true, handle: true, avatarUrl: true, niche: true, isVerified: true }
          }
        }
      }),
      prisma.user.findMany({
        where: { role: 'CREATOR', status: 'ACTIVE', isEnabled: true },
        orderBy: { createdAt: 'desc' },
        take: 12,
        select: {
          id: true,
          fullName: true,
          handle: true,
          avatarUrl: true,
          niche: true,
          bio: true,
          platform: true,
          isVerified: true,
          _count: {
            select: {
              followers: true,
              liveSessions: true
            }
          }
        }
      }),
      prisma.challenge.findMany({
        where: { status: { in: ['OPEN', 'IN_PROGRESS'] } },
        orderBy: [{ isFeatured: 'desc' }, { startDate: 'asc' }],
        take: 6,
        include: {
          _count: { select: { participants: true, submissions: true } }
        }
      })
    ]);

    res.json({
      success: true,
      categories: STREAM_CATEGORIES,
      liveStreams,
      scheduledStreams,
      pastStreams,
      creators,
      featuredChallenges
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStreamDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await prisma.liveSession.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            handle: true,
            avatarUrl: true,
            bio: true,
            niche: true,
            platform: true,
            isVerified: true,
            _count: { select: { followers: true } }
          }
        },
        analytics: { orderBy: { timestamp: 'desc' }, take: 1 },
        chatMessages: {
          where: { isDeleted: false },
          orderBy: { createdAt: 'asc' },
          take: 100,
          include: {
            user: { select: { id: true, fullName: true, handle: true, avatarUrl: true, role: true } }
          }
        }
      }
    });

    if (!session) {
      return res.status(404).json({ success: false, message: 'Stream session not found.' });
    }

    let isFollowing = false;
    if (req.user?.id) {
      const follow = await prisma.creatorFollow.findUnique({
        where: { followerId_creatorId: { followerId: req.user.id, creatorId: session.userId } }
      });
      isFollowing = Boolean(follow);
    }

    res.json({ success: true, stream: session, isFollowing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getCreatorDirectory = async (req, res) => {
  try {
    const creators = await prisma.user.findMany({
      where: { role: 'CREATOR', status: 'ACTIVE', isEnabled: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        fullName: true,
        handle: true,
        avatarUrl: true,
        bannerUrl: true,
        niche: true,
        bio: true,
        platform: true,
        socialUrl: true,
        isVerified: true,
        _count: {
          select: {
            followers: true,
            liveSessions: true,
            achievements: true
          }
        }
      }
    });
    res.json({ success: true, creators });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// AUTHENTICATED CREATOR STREAMING STUDIO
// =========================================================================

exports.getSettings = async (req, res) => {
  try {
    const settings = await streamService.getSettings(req.user.id);
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.connectYouTube = async (req, res) => {
  try {
    const url = youtubeService.getAuthUrl(req.user.id);
    res.json({ success: true, url });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.youtubeCallback = async (req, res) => {
  try {
    const { code, state } = req.query;
    if (!state) return res.status(400).send('Missing user state');
    await youtubeService.handleCallback(code, state);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/creator/studio?youtube=connected`);
  } catch (error) {
    res.status(500).send('YouTube authentication failed: ' + error.message);
  }
};

exports.createStream = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, category, visibility, thumbnailUrl, streamMode } = req.body;
    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Stream title is required.' });
    }

    const roomCode = `elvooriq-${crypto.randomBytes(4).toString('hex')}`;
    const session = await prisma.liveSession.create({
      data: {
        userId,
        title: String(title).trim(),
        description: description ? String(description).trim() : null,
        category: category || 'Creator Talk & Q&A',
        visibility: visibility || 'public',
        thumbnailUrl: thumbnailUrl || null,
        streamMode: streamMode || 'webrtc',
        roomCode,
        status: 'preparing'
      }
    });

    await prisma.liveEvent.create({
      data: {
        sessionId: session.id,
        eventType: 'created',
        payload: JSON.stringify({ streamMode: session.streamMode })
      }
    });

    res.status(201).json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.scheduleStream = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, description, scheduledFor } = req.body;
    if (!title || !scheduledFor) {
      return res.status(400).json({ success: false, message: 'Title and scheduled date/time are required.' });
    }

    const scheduled = await prisma.scheduledStream.create({
      data: {
        userId,
        title: String(title).trim(),
        description: description ? String(description).trim() : null,
        scheduledFor: new Date(scheduledFor),
        status: 'scheduled'
      }
    });

    res.status(201).json({ success: true, scheduled });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.generateStreamToken = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await prisma.liveSession.findUnique({ where: { id } });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Stream session not found.' });
    }

    const isHost = session.userId === req.user.id || req.user.role === 'ADMIN';
    const payload = {
      sessionId: session.id,
      roomCode: session.roomCode || session.id,
      userId: req.user.id,
      role: isHost ? 'HOST' : 'VIEWER',
      exp: Math.floor(Date.now() / 1000) + 4 * 3600
    };

    const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', getSecret('JWT_SECRET'))
      .update(encoded)
      .digest('base64url');

    res.json({
      success: true,
      provider: process.env.LIVEKIT_URL ? 'livekit' : 'elvooriq-webrtc',
      livekitUrl: process.env.LIVEKIT_URL || null,
      roomCode: payload.roomCode,
      role: payload.role,
      token: `${encoded}.${signature}`
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.startStream = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.liveSession.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Stream not found.' });
    if (existing.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only the stream host can start this broadcast.' });
    }

    const updated = await prisma.liveSession.update({
      where: { id },
      data: {
        status: 'live',
        startTime: existing.startTime || new Date()
      }
    });

    await prisma.liveEvent.create({
      data: { sessionId: id, eventType: 'started', payload: JSON.stringify({ startedBy: req.user.id }) }
    });

    // Award live-broadcaster achievement if eligible
    const ach = await prisma.achievement.findUnique({ where: { slug: 'live-broadcaster' } });
    if (ach) {
      await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId: existing.userId, achievementId: ach.id } },
        update: {},
        create: { userId: existing.userId, achievementId: ach.id, sourceType: 'STREAM', sourceId: id }
      });
    }

    // Notify followers
    const followers = await prisma.creatorFollow.findMany({
      where: { creatorId: existing.userId },
      select: { followerId: true }
    });
    if (followers.length > 0) {
      await prisma.notification.createMany({
        data: followers.map((f) => ({
          userId: f.followerId,
          type: 'STREAM_LIVE',
          title: `${req.user.fullName || 'Creator'} is now live`,
          body: updated.title,
          link: `/live/${updated.id}`
        }))
      });
    }

    if (req.io) {
      req.io.of('/live').to(`session_${id}`).emit('stream-started', { sessionId: id, status: 'live' });
    }

    res.json({ success: true, session: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.endStream = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await prisma.liveSession.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Stream not found.' });
    if (existing.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Only the stream host or admin can end this broadcast.' });
    }

    const endTime = new Date();
    const updated = await prisma.liveSession.update({
      where: { id },
      data: {
        status: 'ended',
        endTime,
        viewerCount: 0,
        endedReason: req.body?.reason || 'host_ended'
      }
    });

    await prisma.streamViewerSession.updateMany({
      where: { sessionId: id, leftAt: null },
      data: { leftAt: endTime }
    });

    await prisma.liveEvent.create({
      data: { sessionId: id, eventType: 'stopped', payload: JSON.stringify({ endedBy: req.user.id }) }
    });

    if (req.io) {
      req.io.of('/live').to(`session_${id}`).emit('stream-ended', { sessionId: id });
    }

    res.json({ success: true, session: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getMyStreams = async (req, res) => {
  try {
    const userId = req.user.id;
    const [sessions, scheduled, followersCount, totalChatCount] = await Promise.all([
      prisma.liveSession.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        include: {
          _count: { select: { chatMessages: true, viewerSessions: true } }
        }
      }),
      prisma.scheduledStream.findMany({
        where: { userId },
        orderBy: { scheduledFor: 'asc' }
      }),
      prisma.creatorFollow.count({ where: { creatorId: userId } }),
      prisma.chatMessage.count({ where: { session: { userId }, isDeleted: false } })
    ]);

    let totalDurationMin = 0;
    let peakViewers = 0;
    let sumPeak = 0;
    for (const s of sessions) {
      if (s.startTime && s.endTime) {
        totalDurationMin += Math.max(0, (new Date(s.endTime) - new Date(s.startTime)) / 60000);
      }
      if (s.peakViewers > peakViewers) peakViewers = s.peakViewers;
      sumPeak += s.peakViewers || 0;
    }

    res.json({
      success: true,
      sessions,
      scheduled,
      analytics: {
        totalStreams: sessions.length,
        totalStreamingHours: Number((totalDurationMin / 60).toFixed(2)),
        peakViewers,
        avgPeakViewers: sessions.length ? Number((sumPeak / sessions.length).toFixed(1)) : 0,
        followersCount,
        totalChatMessages: totalChatCount
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// VIEWER INTERACTIONS, FOLLOWS, SAFETY REPORTS, BLOCKS & NOTIFICATIONS
// =========================================================================

exports.joinStream = async (req, res) => {
  try {
    const { id } = req.params;
    const session = await prisma.liveSession.findUnique({ where: { id } });
    if (!session) return res.status(404).json({ success: false, message: 'Stream not found.' });

    const viewerSession = await prisma.streamViewerSession.create({
      data: {
        sessionId: id,
        userId: req.user?.id || null,
        viewerToken: req.body?.viewerToken || crypto.randomBytes(8).toString('hex')
      }
    });

    const activeCount = await prisma.streamViewerSession.count({
      where: { sessionId: id, leftAt: null }
    });

    await prisma.liveSession.update({
      where: { id },
      data: {
        viewerCount: activeCount,
        peakViewers: Math.max(session.peakViewers || 0, activeCount)
      }
    });

    if (req.io) {
      req.io.of('/live').to(`session_${id}`).emit('viewer-count', { sessionId: id, viewerCount: activeCount });
    }

    res.json({ success: true, viewerSessionId: viewerSession.id, viewerCount: activeCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.leaveStream = async (req, res) => {
  try {
    const { id } = req.params;
    const { viewerSessionId } = req.body;
    if (viewerSessionId) {
      const vs = await prisma.streamViewerSession.findUnique({ where: { id: viewerSessionId } });
      if (vs && !vs.leftAt) {
        const now = new Date();
        const durationSec = Math.max(0, Math.floor((now - new Date(vs.joinedAt)) / 1000));
        await prisma.streamViewerSession.update({
          where: { id: viewerSessionId },
          data: { leftAt: now, durationSec }
        });
      }
    }

    const activeCount = await prisma.streamViewerSession.count({
      where: { sessionId: id, leftAt: null }
    });

    await prisma.liveSession.update({
      where: { id },
      data: { viewerCount: activeCount }
    });

    if (req.io) {
      req.io.of('/live').to(`session_${id}`).emit('viewer-count', { sessionId: id, viewerCount: activeCount });
    }

    res.json({ success: true, viewerCount: activeCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleFollow = async (req, res) => {
  try {
    const { creatorId } = req.params;
    const followerId = req.user.id;
    if (creatorId === followerId) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself.' });
    }

    const existing = await prisma.creatorFollow.findUnique({
      where: { followerId_creatorId: { followerId, creatorId } }
    });

    if (existing) {
      await prisma.creatorFollow.delete({ where: { id: existing.id } });
      return res.json({ success: true, following: false });
    }

    await prisma.creatorFollow.create({ data: { followerId, creatorId } });
    res.json({ success: true, following: true });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.fileReport = async (req, res) => {
  try {
    const { targetType, targetId, streamSessionId, reason, details } = req.body;
    if (!targetType || !targetId || !reason) {
      return res.status(400).json({ success: false, message: 'targetType, targetId, and reason are required.' });
    }

    const report = await prisma.report.create({
      data: {
        reporterId: req.user?.id || null,
        targetType,
        targetId,
        streamSessionId: streamSessionId || null,
        reason: String(reason).trim(),
        details: details ? String(details).trim() : null
      }
    });

    res.status(201).json({ success: true, report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.blockUser = async (req, res) => {
  try {
    const { blockedId } = req.body;
    if (!blockedId || blockedId === req.user.id) {
      return res.status(400).json({ success: false, message: 'Valid blockedId is required.' });
    }
    await prisma.userBlock.upsert({
      where: { blockerId_blockedId: { blockerId: req.user.id, blockedId } },
      update: {},
      create: { blockerId: req.user.id, blockedId }
    });
    res.json({ success: true, message: 'User blocked.' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 30
    });
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

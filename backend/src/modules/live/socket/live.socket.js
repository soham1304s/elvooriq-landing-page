const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { getSecret } = require('../../../config/secrets');
const ffmpegService = require('../services/ffmpeg.service');

const prisma = new PrismaClient();
const lastMessageTimes = new Map(); // userId -> timestamp for rate limiting

module.exports = (io) => {
  const liveNamespace = io.of('/live');

  liveNamespace.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        socket.user = jwt.verify(token, getSecret('JWT_SECRET'));
      } catch (_) {}
    }
    next();
  });

  liveNamespace.on('connection', (socket) => {
    socket.on('join-session', (sessionId) => {
      if (!sessionId) return;
      socket.join(`session_${sessionId}`);
      socket.currentSessionId = sessionId;
    });

    socket.on('leave-session', (sessionId) => {
      if (!sessionId) return;
      socket.leave(`session_${sessionId}`);
    });

    // WebRTC Signaling between Broadcaster (Host) and Viewers
    socket.on('webrtc-host-ready', ({ sessionId }) => {
      if (!sessionId) return;
      socket.join(`host_${sessionId}`);
      socket.to(`session_${sessionId}`).emit('webrtc-host-available', { hostSocketId: socket.id });
    });

    socket.on('webrtc-viewer-join', ({ sessionId }) => {
      if (!sessionId) return;
      socket.to(`host_${sessionId}`).emit('webrtc-viewer-joined', { viewerSocketId: socket.id });
    });

    socket.on('webrtc-offer', ({ targetSocketId, offer }) => {
      if (targetSocketId && offer) {
        liveNamespace.to(targetSocketId).emit('webrtc-offer', { fromSocketId: socket.id, offer });
      }
    });

    socket.on('webrtc-answer', ({ targetSocketId, answer }) => {
      if (targetSocketId && answer) {
        liveNamespace.to(targetSocketId).emit('webrtc-answer', { fromSocketId: socket.id, answer });
      }
    });

    socket.on('webrtc-ice-candidate', ({ targetSocketId, candidate }) => {
      if (targetSocketId && candidate) {
        liveNamespace.to(targetSocketId).emit('webrtc-ice-candidate', { fromSocketId: socket.id, candidate });
      }
    });

    // FFmpeg RTMP relay chunks (optional OBS/WebM relay)
    socket.on('stream-data', (data) => {
      const { sessionId, chunk } = data || {};
      if (sessionId && chunk) {
        ffmpegService.feedData(sessionId, chunk);
      }
    });

    // Stream health metrics
    socket.on('stream-health', (data) => {
      const { sessionId, fps, bitrate, droppedFrames } = data || {};
      if (sessionId) {
        liveNamespace.to(`session_${sessionId}`).emit('metrics-update', { fps, bitrate, droppedFrames });
      }
    });

    // Persisted, rate-limited, moderated Live Chat
    socket.on('chat-message', async (data) => {
      try {
        const { sessionId, message, isAnnouncement } = data || {};
        if (!sessionId || !message || !socket.user?.id) return;

        const cleanMsg = String(message).trim().slice(0, 400);
        if (!cleanMsg) return;

        // Rate limit: 1 message per 1.2 seconds per user
        const now = Date.now();
        const prev = lastMessageTimes.get(socket.user.id) || 0;
        if (now - prev < 1200 && socket.user.role !== 'ADMIN') {
          socket.emit('chat-error', { message: 'Slow down! Please wait a moment between messages.' });
          return;
        }
        lastMessageTimes.set(socket.user.id, now);

        // Check moderation mute/ban
        const activeMod = await prisma.chatModeration.findFirst({
          where: {
            targetUserId: socket.user.id,
            action: { in: ['MUTE', 'TIMEOUT', 'BAN'] },
            OR: [{ sessionId }, { sessionId: null }],
            AND: [{ OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }] }]
          }
        });
        if (activeMod) {
          socket.emit('chat-error', { message: `Chat restricted (${activeMod.action}).` });
          return;
        }

        const saved = await prisma.chatMessage.create({
          data: {
            sessionId,
            userId: socket.user.id,
            message: cleanMsg,
            isAnnouncement: Boolean(isAnnouncement) && ['ADMIN', 'EMPLOYEE', 'CREATOR'].includes(socket.user.role)
          },
          include: {
            user: { select: { id: true, fullName: true, handle: true, avatarUrl: true, role: true } }
          }
        });

        liveNamespace.to(`session_${sessionId}`).emit('chat-message', saved);
      } catch (err) {
        console.error('Chat error:', err.message);
      }
    });

    // Moderator Delete / Mute
    socket.on('moderate-message', async ({ sessionId, messageId }) => {
      try {
        if (!socket.user?.id || !messageId) return;
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        const canMod = socket.user.role === 'ADMIN' || socket.user.role === 'EMPLOYEE' || session?.userId === socket.user.id;
        if (!canMod) return;

        await prisma.chatMessage.update({
          where: { id: messageId },
          data: { isDeleted: true, deletedBy: socket.user.id }
        });
        liveNamespace.to(`session_${sessionId}`).emit('chat-message-deleted', { messageId });
      } catch (err) {
        console.error('Moderate error:', err.message);
      }
    });

    socket.on('mute-user', async ({ sessionId, targetUserId, minutes = 10, reason }) => {
      try {
        if (!socket.user?.id || !targetUserId) return;
        const session = await prisma.liveSession.findUnique({ where: { id: sessionId } });
        const canMod = socket.user.role === 'ADMIN' || socket.user.role === 'EMPLOYEE' || session?.userId === socket.user.id;
        if (!canMod) return;

        await prisma.chatModeration.create({
          data: {
            sessionId,
            targetUserId,
            moderatorId: socket.user.id,
            action: 'TIMEOUT',
            reason: reason || 'Moderator timeout',
            expiresAt: new Date(Date.now() + Number(minutes) * 60000)
          }
        });
        liveNamespace.to(`session_${sessionId}`).emit('user-muted', { targetUserId, minutes });
      } catch (err) {
        console.error('Mute error:', err.message);
      }
    });
  });

  ffmpegService.on('start', ({ sessionId }) => {
    liveNamespace.to(`session_${sessionId}`).emit('stream-started', { sessionId });
  });

  ffmpegService.on('error', ({ sessionId, error }) => {
    liveNamespace.to(`session_${sessionId}`).emit('stream-error', { error: error.message });
  });

  ffmpegService.on('end', ({ sessionId }) => {
    liveNamespace.to(`session_${sessionId}`).emit('stream-ended', { sessionId });
  });
};

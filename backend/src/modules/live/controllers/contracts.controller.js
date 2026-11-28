const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
const { getAllFlags, updateFlag } = require('../services/featureFlags.service');

const prisma = new PrismaClient();

// =========================================================================
// CREATOR CONTRACTUAL COMPENSATION (SEPARATE FROM GAMES & WAGERING)
// =========================================================================

exports.getMyContracts = async (req, res) => {
  try {
    const creatorId = req.user.id;
    const [contracts, invoices, payments] = await Promise.all([
      prisma.creatorContract.findMany({
        where: { creatorId },
        orderBy: { createdAt: 'desc' },
        include: { deliverables: true }
      }),
      prisma.creatorInvoice.findMany({
        where: { creatorId },
        orderBy: { issuedAt: 'desc' }
      }),
      prisma.creatorPayment.findMany({
        where: { creatorId },
        orderBy: { createdAt: 'desc' }
      })
    ]);

    const approvedCompensation = contracts
      .filter((c) => ['APPROVED', 'INVOICE_PENDING', 'PAYMENT_PROCESSING', 'PAID'].includes(c.status))
      .reduce((sum, c) => sum + Number(c.compensationAmount || 0), 0);

    const paidTotal = payments
      .filter((p) => p.status === 'PAID' || p.status === 'RECONCILED')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);

    const pendingInvoicesTotal = invoices
      .filter((i) => i.status === 'PENDING' || i.status === 'APPROVED')
      .reduce((sum, i) => sum + Number(i.netPayable || 0), 0);

    res.json({
      success: true,
      summary: {
        totalContracts: contracts.length,
        approvedCompensation,
        paidTotal,
        pendingInvoicesTotal
      },
      contracts,
      invoices,
      payments
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.acceptContract = async (req, res) => {
  try {
    const { id } = req.params;
    const contract = await prisma.creatorContract.findUnique({ where: { id } });
    if (!contract || contract.creatorId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Contract not found.' });
    }
    if (contract.status !== 'CONTRACT_PENDING') {
      return res.status(400).json({ success: false, message: 'Contract is not awaiting acceptance.' });
    }

    const updated = await prisma.creatorContract.update({
      where: { id },
      data: { status: 'IN_PROGRESS', acceptedAt: new Date() }
    });

    res.json({ success: true, contract: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.submitDeliverable = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, proofUrl, streamSessionId } = req.body;
    const contract = await prisma.creatorContract.findUnique({ where: { id } });
    if (!contract || contract.creatorId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Contract not found.' });
    }
    if (!title) {
      return res.status(400).json({ success: false, message: 'Deliverable title is required.' });
    }

    const deliverable = await prisma.creatorDeliverable.create({
      data: {
        contractId: id,
        title: String(title).trim(),
        description: description ? String(description).trim() : null,
        proofUrl: proofUrl ? String(proofUrl).trim() : null,
        streamSessionId: streamSessionId || null,
        status: 'SUBMITTED',
        submittedAt: new Date()
      }
    });

    await prisma.creatorContract.update({
      where: { id },
      data: { status: 'DELIVERABLES_SUBMITTED' }
    });

    res.status(201).json({ success: true, deliverable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.disputeContract = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const contract = await prisma.creatorContract.findUnique({ where: { id } });
    if (!contract || contract.creatorId !== req.user.id) {
      return res.status(404).json({ success: false, message: 'Contract not found.' });
    }

    const updated = await prisma.creatorContract.update({
      where: { id },
      data: { status: 'DISPUTED', disputeReason: reason || 'Creator requested review.' }
    });

    res.json({ success: true, contract: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// ADMIN LIVE OPERATIONS, CONTRACTS, REWARDS, REPORTS & FEATURE FLAGS
// =========================================================================

exports.getAdminOverview = async (req, res) => {
  try {
    const [
      flags,
      activeStreams,
      openReports,
      pendingRewards,
      contracts,
      invoices,
      auditLogs,
      creators
    ] = await Promise.all([
      getAllFlags(),
      prisma.liveSession.findMany({
        where: { status: { in: ['live', 'preparing', 'starting'] } },
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, email: true, handle: true } } }
      }),
      prisma.report.findMany({
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: { reporter: { select: { fullName: true, email: true } } }
      }),
      prisma.rewardApproval.findMany({
        orderBy: { createdAt: 'desc' },
        take: 30,
        include: { reward: true }
      }),
      prisma.creatorContract.findMany({
        orderBy: { createdAt: 'desc' },
        take: 40,
        include: {
          creator: { select: { id: true, fullName: true, email: true, handle: true } },
          deliverables: true
        }
      }),
      prisma.creatorInvoice.findMany({
        orderBy: { issuedAt: 'desc' },
        take: 40,
        include: { creator: { select: { fullName: true, email: true } }, payment: true }
      }),
      prisma.adminAuditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 40,
        include: { actor: { select: { fullName: true, email: true } } }
      }),
      prisma.user.findMany({
        where: { role: 'CREATOR' },
        select: { id: true, fullName: true, email: true, handle: true, status: true, isEnabled: true }
      })
    ]);

    res.json({
      success: true,
      flags,
      activeStreams,
      openReports,
      pendingRewards,
      contracts,
      invoices,
      auditLogs,
      creators
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createContract = async (req, res) => {
  try {
    const { creatorId, title, scopeOfWork, deliverablesSpec, compensationAmount, currency } = req.body;
    if (!creatorId || !title || !scopeOfWork || !compensationAmount) {
      return res.status(400).json({ success: false, message: 'creatorId, title, scopeOfWork, and compensationAmount are required.' });
    }

    const contract = await prisma.creatorContract.create({
      data: {
        creatorId,
        title: String(title).trim(),
        scopeOfWork: String(scopeOfWork).trim(),
        deliverablesSpec: deliverablesSpec ? String(deliverablesSpec).trim() : 'Approved sponsored livestream and summary report.',
        compensationAmount: Number(compensationAmount),
        currency: currency || 'INR',
        status: 'CONTRACT_PENDING'
      }
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: req.user.id,
        action: 'CREATOR_CONTRACT_CREATED',
        targetType: 'CreatorContract',
        targetId: contract.id,
        details: JSON.stringify({ creatorId, amount: contract.compensationAmount, currency: contract.currency })
      }
    });

    res.status(201).json({ success: true, contract });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.approveContractAndInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { tdsRate = 0.1 } = req.body || {};

    const result = await prisma.$transaction(async (tx) => {
      const contract = await tx.creatorContract.findUnique({ where: { id } });
      if (!contract) throw new Error('Contract not found.');

      const updatedContract = await tx.creatorContract.update({
        where: { id },
        data: {
          status: 'INVOICE_PENDING',
          approvedBy: req.user.id,
          approvedAt: new Date()
        }
      });

      const amount = Number(contract.compensationAmount);
      const tdsAmount = Number((amount * Number(tdsRate)).toFixed(2));
      const netPayable = Number((amount - tdsAmount).toFixed(2));
      const invoiceNumber = `ELV-INV-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

      const invoice = await tx.creatorInvoice.create({
        data: {
          contractId: id,
          creatorId: contract.creatorId,
          invoiceNumber,
          amount,
          taxAmount: 0,
          tdsAmount,
          netPayable,
          currency: contract.currency,
          status: 'APPROVED'
        }
      });

      await tx.adminAuditLog.create({
        data: {
          actorId: req.user.id,
          action: 'CONTRACT_APPROVED_INVOICE_ISSUED',
          targetType: 'CreatorInvoice',
          targetId: invoice.id,
          details: JSON.stringify({ contractId: id, invoiceNumber, netPayable })
        }
      });

      return { contract: updatedContract, invoice };
    });

    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.recordInvoicePayment = async (req, res) => {
  try {
    const { invoiceId } = req.params;
    const { paymentMethod = 'BANK_TRANSFER', referenceId } = req.body || {};

    const result = await prisma.$transaction(async (tx) => {
      const invoice = await tx.creatorInvoice.findUnique({
        where: { id: invoiceId },
        include: { payment: true }
      });
      if (!invoice) throw new Error('Invoice not found.');
      if (invoice.payment) throw new Error('Duplicate payment prevented: invoice already has a payment record.');

      const ref = referenceId ? String(referenceId).trim() : `TXN-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

      const payment = await tx.creatorPayment.create({
        data: {
          invoiceId: invoice.id,
          contractId: invoice.contractId,
          creatorId: invoice.creatorId,
          amount: invoice.netPayable,
          currency: invoice.currency,
          paymentMethod,
          referenceId: ref,
          status: 'PAID',
          processedBy: req.user.id,
          processedAt: new Date()
        }
      });

      await tx.creatorInvoice.update({ where: { id: invoice.id }, data: { status: 'PAID' } });
      await tx.creatorContract.update({ where: { id: invoice.contractId }, data: { status: 'PAID' } });

      await tx.adminAuditLog.create({
        data: {
          actorId: req.user.id,
          action: 'CREATOR_PAYMENT_RECORDED',
          targetType: 'CreatorPayment',
          targetId: payment.id,
          details: JSON.stringify({ invoiceId: invoice.id, amount: payment.amount, referenceId: ref })
        }
      });

      return payment;
    });

    res.json({ success: true, payment: result });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

exports.approveReward = async (req, res) => {
  try {
    const { approvalId } = req.params;
    const { status = 'ISSUED', notes } = req.body;
    const approval = await prisma.rewardApproval.findUnique({
      where: { id: approvalId },
      include: { reward: true }
    });
    if (!approval) return res.status(404).json({ success: false, message: 'Reward approval not found.' });
    if (approval.reward.isCash) {
      return res.status(403).json({ success: false, message: 'Cash reward approvals are blocked under Indian compliance rules.' });
    }

    const updated = await prisma.rewardApproval.update({
      where: { id: approvalId },
      data: { status, approvedBy: req.user.id, notes: notes || approval.notes }
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: req.user.id,
        action: 'REWARD_APPROVAL_UPDATED',
        targetType: 'RewardApproval',
        targetId: approvalId,
        details: JSON.stringify({ status })
      }
    });

    res.json({ success: true, approval: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.terminateStream = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body || {};
    const updated = await prisma.liveSession.update({
      where: { id },
      data: {
        status: 'ended',
        endTime: new Date(),
        viewerCount: 0,
        endedReason: reason || 'terminated_by_moderator'
      }
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: req.user.id,
        action: 'STREAM_TERMINATED',
        targetType: 'LiveSession',
        targetId: id,
        details: JSON.stringify({ reason: updated.endedReason })
      }
    });

    if (req.io) {
      req.io.of('/live').to(`session_${id}`).emit('stream-ended', { sessionId: id, terminated: true });
    }

    res.json({ success: true, session: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resolveReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status = 'RESOLVED', resolutionNotes } = req.body;
    const updated = await prisma.report.update({
      where: { id },
      data: { status, resolvedBy: req.user.id, resolutionNotes: resolutionNotes || null }
    });
    res.json({ success: true, report: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleFeatureFlag = async (req, res) => {
  try {
    const { key } = req.params;
    const { enabled, legalApprovalRef } = req.body;
    const updated = await updateFlag(key, enabled, req.user.id, legalApprovalRef);
    res.json({ success: true, flag: updated });
  } catch (error) {
    res.status(403).json({ success: false, message: error.message });
  }
};

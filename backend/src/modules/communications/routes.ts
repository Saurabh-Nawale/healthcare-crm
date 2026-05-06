import { Router } from 'express';
import { prisma } from '../../config/database';
import { asyncHandler } from '../../middleware/errorHandler';
import { auditLog } from '../../middleware/audit';
import { ApiResponse } from '../../types';
import { authenticate } from '../../middleware/auth';

const router = Router();

// Get communications with filters
router.get('/', asyncHandler(async (req, res) => {
  const {
    patientId,
    channel,
    direction,
    isAutomated,
    page = '1',
    limit = '20',
  } = req.query;

  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const skip = (pageNum - 1) * limitNum;

  const where: Record<string, unknown> = {};
  if (patientId) where.patientId = patientId;
  if (channel) where.channel = channel;
  if (direction) where.direction = direction;
  if (isAutomated !== undefined) where.isAutomated = isAutomated === 'true';

  const [communications, total] = await Promise.all([
    prisma.communication.findMany({
      where,
      skip,
      take: limitNum,
      orderBy: { createdAt: 'desc' },
      include: {
        patient: { select: { firstName: true, lastName: true, mrn: true } },
        sender: { select: { firstName: true, lastName: true } },
      },
    }),
    prisma.communication.count({ where }),
  ]);

  res.json({
    success: true,
    data: communications,
    meta: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
  } as ApiResponse);
}));

// Send communication
router.post('/', authenticate, auditLog('CREATE', 'COMMUNICATION'), asyncHandler(async (req, res) => {
  const { patientId, channel, subject, content, templateId, isAutomated } = req.body;

  // Check patient communication consent
  if (channel === 'EMAIL' || channel === 'SMS') {
    const consent = await prisma.consent.findUnique({
      where: {
        patientId_consentType: {
          patientId,
          consentType: 'COMMUNICATION',
        },
      },
    });

    if (!consent || !consent.granted) {
      res.status(403).json({
        success: false,
        error: 'Patient has not consented to this communication channel',
      } as ApiResponse);
      return;
    }
  }

  const communication = await prisma.communication.create({
    data: {
      patientId,
      senderId: req.user!.id,
      channel,
      direction: 'OUTBOUND',
      subject,
      content,
      templateId,
      isAutomated: isAutomated || false,
      sentAt: new Date(),
    },
    include: {
      patient: { select: { firstName: true, lastName: true } },
      sender: { select: { firstName: true, lastName: true } },
    },
  });

  res.status(201).json({
    success: true,
    data: communication,
    message: 'Communication sent successfully',
  } as ApiResponse);
}));

// Get communication templates
router.get('/templates', asyncHandler(async (req, res) => {
  const { category, isActive } = req.query;

  const where: Record<string, unknown> = {};
  if (category) where.category = category;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const templates = await prisma.communicationTemplate.findMany({
    where,
    orderBy: { category: 'asc' },
  });

  res.json({ success: true, data: templates } as ApiResponse);
}));

// Create template
router.post('/templates', auditLog('CREATE', 'COMMUNICATION_TEMPLATE'), asyncHandler(async (req, res) => {
  const template = await prisma.communicationTemplate.create({
    data: req.body,
  });

  res.status(201).json({
    success: true,
    data: template,
    message: 'Template created successfully',
  } as ApiResponse);
}));

export default router;

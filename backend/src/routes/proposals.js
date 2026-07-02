const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

function generateExpRefNo() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VSP/EXP/${year}/${rand}`;
}

router.get("/", auth, async (req, res) => {
  const { status, role } = req.query;
  const where = {};

  if (status) where.status = status;

  if (req.user.role === "EIC") {
    where.createdById = req.user.id;
  } else if (role === "pending-hod") {
    where.status = "SUBMITTED";
  } else if (role === "pending-committee") {
    where.status = "HOD_CLEARED";
  } else if (role === "ready-wo") {
    where.status = "COMMITTEE_APPROVED";
  }

  const proposals = await prisma.proposal.findMany({
    where,
    include: {
      createdBy: { select: { id: true, name: true, email: true, deptSect: true } },
      hodClearance: { include: { clearedBy: { select: { name: true } } } },
      committeeApproval: { include: { approvedBy: { select: { name: true } } } },
      workOrders: true,
    },
    orderBy: { createdAt: "desc" },
  });

  res.json(proposals);
});

router.get("/stats/dashboard", auth, async (_req, res) => {
  const [total, submitted, hodCleared, committeeApproved, workOrders] = await Promise.all([
    prisma.proposal.count(),
    prisma.proposal.count({ where: { status: "SUBMITTED" } }),
    prisma.proposal.count({ where: { status: "HOD_CLEARED" } }),
    prisma.proposal.count({ where: { status: "COMMITTEE_APPROVED" } }),
    prisma.workOrder.count(),
  ]);

  res.json({ total, submitted, hodCleared, committeeApproved, workOrders });
});

router.get("/:id", auth, async (req, res) => {
  const proposal = await prisma.proposal.findUnique({
    where: { id: req.params.id },
    include: {
      createdBy: { select: { id: true, name: true, email: true, deptSect: true } },
      hodClearance: { include: { clearedBy: { select: { name: true } } } },
      committeeApproval: { include: { approvedBy: { select: { name: true } } } },
      workOrders: true,
    },
  });

  if (!proposal) return res.status(404).json({ error: "Proposal not found" });
  res.json(proposal);
});

router.post("/", auth, requireRole("EIC", "ADMIN"), async (req, res) => {
  const data = req.body;

  const proposal = await prisma.proposal.create({
    data: {
      deptSect: data.deptSect,
      notesheetNo: data.notesheetNo,
      notesheetDate: new Date(data.notesheetDate),
      workDesc: data.workDesc,
      clasif1: data.clasif1,
      clasif2: data.clasif2,
      category: data.category,
      awardHistory: data.awardHistory,
      proposedPeriod: data.proposedPeriod,
      proposedValue: parseFloat(data.proposedValue),
      proposedAgency: data.proposedAgency,
      prevYear1Period: data.prevYear1Period || null,
      prevYear1Value: data.prevYear1Value ? parseFloat(data.prevYear1Value) : null,
      prevYear1Agency: data.prevYear1Agency || null,
      prevYear2Period: data.prevYear2Period || null,
      prevYear2Value: data.prevYear2Value ? parseFloat(data.prevYear2Value) : null,
      prevYear2Agency: data.prevYear2Agency || null,
      prevYear3Period: data.prevYear3Period || null,
      prevYear3Value: data.prevYear3Value ? parseFloat(data.prevYear3Value) : null,
      prevYear3Agency: data.prevYear3Agency || null,
      justification: data.justification,
      status: data.submit ? "SUBMITTED" : "DRAFT",
      createdById: req.user.id,
    },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
    },
  });

  res.status(201).json(proposal);
});

router.put("/:id", auth, requireRole("EIC", "ADMIN"), async (req, res) => {
  const existing = await prisma.proposal.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Proposal not found" });
  if (existing.createdById !== req.user.id && req.user.role !== "ADMIN") {
    return res.status(403).json({ error: "Forbidden" });
  }
  if (!["DRAFT", "HOD_REJECTED"].includes(existing.status)) {
    return res.status(400).json({ error: "Cannot edit proposal in current status" });
  }

  const data = req.body;
  const proposal = await prisma.proposal.update({
    where: { id: req.params.id },
    data: {
      deptSect: data.deptSect,
      notesheetNo: data.notesheetNo,
      notesheetDate: new Date(data.notesheetDate),
      workDesc: data.workDesc,
      clasif1: data.clasif1,
      clasif2: data.clasif2,
      category: data.category,
      awardHistory: data.awardHistory,
      proposedPeriod: data.proposedPeriod,
      proposedValue: parseFloat(data.proposedValue),
      proposedAgency: data.proposedAgency,
      prevYear1Period: data.prevYear1Period || null,
      prevYear1Value: data.prevYear1Value ? parseFloat(data.prevYear1Value) : null,
      prevYear1Agency: data.prevYear1Agency || null,
      prevYear2Period: data.prevYear2Period || null,
      prevYear2Value: data.prevYear2Value ? parseFloat(data.prevYear2Value) : null,
      prevYear2Agency: data.prevYear2Agency || null,
      prevYear3Period: data.prevYear3Period || null,
      prevYear3Value: data.prevYear3Value ? parseFloat(data.prevYear3Value) : null,
      prevYear3Agency: data.prevYear3Agency || null,
      justification: data.justification,
      status: data.submit ? "SUBMITTED" : existing.status,
    },
  });

  res.json(proposal);
});

router.post("/:id/submit", auth, requireRole("EIC", "ADMIN"), async (req, res) => {
  const existing = await prisma.proposal.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Proposal not found" });

  const proposal = await prisma.proposal.update({
    where: { id: req.params.id },
    data: { status: "SUBMITTED" },
  });

  res.json(proposal);
});

router.post("/:id/hod-clearance", auth, requireRole("HOD", "ADMIN"), async (req, res) => {
  const { status, remarks } = req.body;
  if (!["CLEARED", "REJECTED"].includes(status)) {
    return res.status(400).json({ error: "Status must be CLEARED or REJECTED" });
  }

  const existing = await prisma.proposal.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.status !== "SUBMITTED") {
    return res.status(400).json({ error: "Proposal not pending HOD clearance" });
  }

  const proposalStatus = status === "CLEARED" ? "HOD_CLEARED" : "HOD_REJECTED";

  const [clearance, proposal] = await prisma.$transaction([
    prisma.hodClearance.upsert({
      where: { proposalId: req.params.id },
      create: {
        proposalId: req.params.id,
        clearedById: req.user.id,
        status,
        remarks: remarks || null,
      },
      update: { clearedById: req.user.id, status, remarks: remarks || null, clearedAt: new Date() },
    }),
    prisma.proposal.update({
      where: { id: req.params.id },
      data: { status: proposalStatus },
    }),
  ]);

  res.json({ clearance, proposal });
});

router.post("/:id/committee-approval", auth, requireRole("COMMITTEE", "ADMIN"), async (req, res) => {
  const { status, recommendation } = req.body;
  if (!["APPROVED", "REJECTED"].includes(status)) {
    return res.status(400).json({ error: "Status must be APPROVED or REJECTED" });
  }

  const existing = await prisma.proposal.findUnique({ where: { id: req.params.id } });
  if (!existing || existing.status !== "HOD_CLEARED") {
    return res.status(400).json({ error: "Proposal not pending committee approval" });
  }

  const proposalStatus = status === "APPROVED" ? "COMMITTEE_APPROVED" : "COMMITTEE_REJECTED";
  const expRefNo = status === "APPROVED" ? generateExpRefNo() : existing.expRefNo;

  const [approval, proposal] = await prisma.$transaction([
    prisma.committeeApproval.upsert({
      where: { proposalId: req.params.id },
      create: {
        proposalId: req.params.id,
        approvedById: req.user.id,
        recommendation,
        status,
        reportGenerated: status === "APPROVED",
      },
      update: {
        approvedById: req.user.id,
        recommendation,
        status,
        reportGenerated: status === "APPROVED",
        approvedAt: new Date(),
      },
    }),
    prisma.proposal.update({
      where: { id: req.params.id },
      data: { status: proposalStatus, expRefNo },
    }),
  ]);

  res.json({ approval, proposal });
});

module.exports = router;

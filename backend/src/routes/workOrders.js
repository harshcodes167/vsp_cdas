const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

function generateWoNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(10000 + Math.random() * 90000);
  return `VSP/WO/${year}/${rand}`;
}

router.get("/", auth, async (req, res) => {
  const workOrders = await prisma.workOrder.findMany({
    include: {
      proposal: {
        include: {
          createdBy: { select: { name: true, deptSect: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  res.json(workOrders);
});

router.get("/:id", auth, async (req, res) => {
  const workOrder = await prisma.workOrder.findUnique({
    where: { id: req.params.id },
    include: {
      proposal: {
        include: {
          createdBy: { select: { name: true, deptSect: true } },
          committeeApproval: true,
          hodClearance: true,
        },
      },
    },
  });
  if (!workOrder) return res.status(404).json({ error: "Work order not found" });
  res.json(workOrder);
});

router.post("/", auth, requireRole("EIC", "ADMIN"), async (req, res) => {
  const { proposalId } = req.body;
  const proposal = await prisma.proposal.findUnique({ where: { id: proposalId } });

  if (!proposal) return res.status(404).json({ error: "Proposal not found" });
  if (proposal.status !== "COMMITTEE_APPROVED") {
    return res.status(400).json({ error: "Proposal must be committee approved" });
  }
  if (!proposal.expRefNo) {
    return res.status(400).json({ error: "Proposal missing exp ref no" });
  }

  const workOrder = await prisma.workOrder.create({
    data: {
      woNumber: generateWoNumber(),
      proposalId: proposal.id,
      expRefNo: proposal.expRefNo,
      workDesc: proposal.workDesc,
      value: proposal.proposedValue,
      agency: proposal.proposedAgency,
      period: proposal.proposedPeriod,
    },
  });

  await prisma.proposal.update({
    where: { id: proposal.id },
    data: { status: "WO_GENERATED" },
  });

  res.status(201).json(workOrder);
});

module.exports = router;

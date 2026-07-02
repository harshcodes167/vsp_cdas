const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

router.get("/shops", async (_req, res) => {
  const items = await prisma.equipmentMaster.findMany({ select: { shopCode: true, shopDesc: true } });
  const shops = Array.from(new Map(items.map((item) => [item.shopCode, item]))).map(([_, item]) => item);
  res.json(shops);
});

router.get("/", async (req, res) => {
  const { shopCode, eqptCode, subEqptCode } = req.query;
  const where = {};
  if (shopCode) where.shopCode = String(shopCode);
  if (eqptCode) where.eqptCode = String(eqptCode);
  if (subEqptCode) where.subEqptCode = String(subEqptCode);

  const equipments = await prisma.equipmentMaster.findMany({ where, orderBy: { shopCode: "asc" } });
  res.json(equipments);
});

router.get("/by-shop", async (req, res) => {
  const shopCode = req.query.shopCode;
  if (!shopCode) return res.status(400).json({ error: "shopCode is required" });

  const items = await prisma.equipmentMaster.findMany({ where: { shopCode: String(shopCode) } });
  const equipments = Array.from(new Map(items.map((item) => [item.eqptCode, { eqptCode: item.eqptCode, eqptName: item.eqptName }]))).map(([_, item]) => item);
  res.json(equipments);
});

router.get("/by-equipment", async (req, res) => {
  const { shopCode, eqptCode } = req.query;
  if (!shopCode || !eqptCode) return res.status(400).json({ error: "shopCode and eqptCode are required" });

  const items = await prisma.equipmentMaster.findMany({ where: { shopCode: String(shopCode), eqptCode: String(eqptCode) } });
  const subEquipment = Array.from(new Map(items.map((item) => [item.subEqptCode, { subEqptCode: item.subEqptCode, subEqptName: item.subEqptName }]))).map(([_, item]) => item);
  res.json(subEquipment);
});

router.post("/", requireRole("sys_admin"), async (req, res) => {
  const { shopCode, shopDesc, eqptCode, eqptName, subEqptCode, subEqptName } = req.body;
  if (!shopCode || !shopDesc || !eqptCode || !eqptName || !subEqptCode || !subEqptName) {
    return res.status(400).json({ error: "All equipment fields are required" });
  }

  try {
    const equipment = await prisma.equipmentMaster.create({
      data: { shopCode, shopDesc, eqptCode, eqptName, subEqptCode, subEqptName },
    });
    res.status(201).json(equipment);
  } catch (error) {
    res.status(400).json({ error: "Failed to create equipment. Ensure codes are unique." });
  }
});

router.put("/:id", requireRole("sys_admin"), async (req, res) => {
  const { shopCode, shopDesc, eqptCode, eqptName, subEqptCode, subEqptName } = req.body;
  const existing = await prisma.equipmentMaster.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Equipment not found" });

  try {
    const equipment = await prisma.equipmentMaster.update({
      where: { id: req.params.id },
      data: { shopCode, shopDesc, eqptCode, eqptName, subEqptCode, subEqptName },
    });
    res.json(equipment);
  } catch (error) {
    res.status(400).json({ error: "Failed to update equipment" });
  }
});

router.delete("/:id", requireRole("sys_admin"), async (req, res) => {
  const existing = await prisma.equipmentMaster.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "Equipment not found" });

  await prisma.equipmentMaster.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

module.exports = router;

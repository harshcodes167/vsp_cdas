const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { auth } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

function parseDate(value) {
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function endOfDay(date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

router.get("/stats", async (_req, res) => {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totalDelays, todaysDelays, monthDelays, activeUsers, totalEquipment] = await Promise.all([
    prisma.delayData.count(),
    prisma.delayData.count({ where: { delayFrom: { gte: startOfDay } } }),
    prisma.delayData.count({ where: { delayFrom: { gte: startOfMonth } } }),
    prisma.user.count({ where: { active: true } }),
    prisma.equipmentMaster.count(),
  ]);

  const agencyItems = await prisma.delayData.findMany({ select: { agency: true } });
  const agencyDelays = agencyItems.reduce((acc, item) => {
    acc[item.agency] = (acc[item.agency] || 0) + 1;
    return acc;
  }, {});

  res.json({ totalDelays, todaysDelays, monthDelays, activeUsers, totalEquipment, agencyDelays });
});

router.get("/charts", async (req, res) => {
  const { shopDesc, fromDate, toDate } = req.query;
  const where = {};

  if (shopDesc && shopDesc !== "ALL") where.shopDesc = String(shopDesc);

  const fromDateValue = fromDate ? parseDate(fromDate) : null;
  const toDateValue = toDate ? parseDate(toDate) : null;

  if (fromDate && !fromDateValue) return res.status(400).json({ error: "Invalid fromDate" });
  if (toDate && !toDateValue) return res.status(400).json({ error: "Invalid toDate" });

  if (fromDateValue || toDateValue) {
    where.delayFrom = {};
    if (fromDateValue) where.delayFrom.gte = fromDateValue;
    if (toDateValue) where.delayFrom.lte = endOfDay(toDateValue);
  }

  const delays = await prisma.delayData.findMany({ where, orderBy: { delayFrom: "asc" } });

  const shopCounts = delays.reduce((acc, item) => {
    acc[item.shopDesc] = (acc[item.shopDesc] || 0) + 1;
    return acc;
  }, {});

  const agencyCounts = delays.reduce((acc, item) => {
    acc[item.agency] = (acc[item.agency] || 0) + 1;
    return acc;
  }, {});

  const totalHoursByShop = delays.reduce((acc, item) => {
    acc[item.shopDesc] = (acc[item.shopDesc] || 0) + item.delayDuration / 60;
    return acc;
  }, {});

  const monthlyTrend = {};
  delays.forEach((delay) => {
    const monthKey = `${delay.delayFrom.getFullYear()}-${String(delay.delayFrom.getMonth() + 1).padStart(2, "0")}`;
    monthlyTrend[monthKey] = (monthlyTrend[monthKey] || 0) + delay.delayDuration / 60;
  });

  const topEquipment = delays.reduce((acc, item) => {
    acc[item.eqptName] = (acc[item.eqptName] || 0) + item.delayDuration / 60;
    return acc;
  }, {});

  const chartData = {
    delaysByShop: Object.entries(shopCounts).map(([shop, value]) => ({ shop, value })),
    delaysByAgency: Object.entries(agencyCounts).map(([agency, value]) => ({ agency, value })),
    totalDelayHoursByShop: Object.entries(totalHoursByShop).map(([shop, hours]) => ({ shop, hours: Number(hours.toFixed(2)) })),
    monthlyDelayTrend: Object.entries(monthlyTrend).map(([month, hours]) => ({ month, hours: Number(hours.toFixed(2)) })),
    topDelayedEquipment: Object.entries(topEquipment)
      .map(([eqptName, hours]) => ({ eqptName, hours: Number(hours.toFixed(2)) }))
      .sort((a, b) => b.hours - a.hours)
      .slice(0, 10),
  };

  res.json(chartData);
});

module.exports = router;

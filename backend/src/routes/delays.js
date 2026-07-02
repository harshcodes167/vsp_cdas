const express = require("express");
const { PrismaClient } = require("@prisma/client");
const { auth } = require("../middleware/auth");
const ExcelJS = require("exceljs");

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);

const ALLOWED_SORT_FIELDS = ["delayFrom", "createdAt", "shopDesc", "eqptName", "delayDuration"];

function parseDate(value) {
  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function endOfDay(date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

function buildFilter(query) {
  const where = {};
  if (query.shopDesc && query.shopDesc !== "ALL") where.shopDesc = String(query.shopDesc);

  const fromDate = query.fromDate ? parseDate(query.fromDate) : null;
  const toDate = query.toDate ? parseDate(query.toDate) : null;

  if (query.fromDate && !fromDate) throw new Error("Invalid fromDate");
  if (query.toDate && !toDate) throw new Error("Invalid toDate");

  if (fromDate || toDate) {
    where.delayFrom = {};
    if (fromDate) where.delayFrom.gte = fromDate;
    if (toDate) where.delayFrom.lte = endOfDay(toDate);
  }

  if (query.search) {
    const search = String(query.search);
    where.OR = [
      { shopDesc: { contains: search } },
      { eqptName: { contains: search } },
      { subEqptName: { contains: search } },
      { delayDesc: { contains: search } },
      { enteredByName: { contains: search } },
    ];
  }

  if (query.agencies) {
    const agenciesList = String(query.agencies).split(",").filter(Boolean);
    if (agenciesList.length > 0) {
      where.agency = { in: agenciesList };
    }
  }

  const minDuration = query.minDuration ? parseInt(String(query.minDuration), 10) : null;
  const maxDuration = query.maxDuration ? parseInt(String(query.maxDuration), 10) : null;

  if (minDuration !== null || maxDuration !== null) {
    where.delayDuration = {};
    if (minDuration !== null) where.delayDuration.gte = minDuration;
    if (maxDuration !== null) where.delayDuration.lte = maxDuration;
  }

  return where;
}

router.post("/", async (req, res) => {
  const {
    shopCode,
    shopDesc,
    eqptCode,
    eqptName,
    subEqptCode,
    subEqptName,
    agency,
    delayFrom,
    delayUpto,
    delayDesc,
  } = req.body;

  if (!shopCode || !shopDesc || !eqptCode || !eqptName || !subEqptCode || !subEqptName || !agency || !delayFrom || !delayUpto || !delayDesc) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const fromDate = parseDate(delayFrom);
  const uptoDate = parseDate(delayUpto);
  if (!fromDate || !uptoDate) {
    return res.status(400).json({ error: "Invalid date values" });
  }

  if (uptoDate <= fromDate) {
    return res.status(400).json({ error: "Delay Upto must be after Delay From" });
  }

  const delayDuration = (uptoDate.getTime() - fromDate.getTime()) / 60000; // minutes

  const delay = await prisma.delayData.create({
    data: {
      shopCode,
      shopDesc,
      eqptCode,
      eqptName,
      subEqptCode,
      subEqptName,
      agency,
      delayFrom: fromDate,
      delayUpto: uptoDate,
      delayDuration,
      delayDesc,
      enteredBy: req.user.empNo,
      enteredByName: req.user.empName,
    },
  });

  res.status(201).json(delay);
});

router.get("/", async (req, res) => {
  const page = Math.max(1, parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || "20"), 10) || 20));
  const sortBy = ALLOWED_SORT_FIELDS.includes(String(req.query.sortBy || "delayFrom")) ? String(req.query.sortBy || "delayFrom") : "delayFrom";
  const sortOrder = String(req.query.sortOrder || "desc");

  let where;
  try {
    where = buildFilter(req.query);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  const total = await prisma.delayData.count({ where });

  const delays = await prisma.delayData.findMany({
    where,
    orderBy: { [sortBy]: sortOrder === "asc" ? "asc" : "desc" },
    skip: (page - 1) * limit,
    take: limit,
  });

  res.json({ items: delays, total });
});

router.get("/export/csv", async (req, res) => {
  const where = buildFilter(req.query);
  const delays = await prisma.delayData.findMany({ where, orderBy: { delayFrom: "desc" } });

  const columns = [
    "Shop Description",
    "Equipment Name",
    "Sub Equipment Name",
    "Agency",
    "Delay From",
    "Delay Upto",
    "Delay Duration (mins)",
    "Delay Description",
    "Entered By",
    "Timestamp",
  ];

  const rows = delays.map((delay) => [
    delay.shopDesc,
    delay.eqptName,
    delay.subEqptName,
    delay.agency,
    delay.delayFrom.toISOString(),
    delay.delayUpto.toISOString(),
    delay.delayDuration,
    delay.delayDesc,
    delay.enteredByName,
    delay.createdAt.toISOString(),
  ]);

  const csv = [columns.join(","), ...rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))].join("\n");

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=delay-report.csv");
  res.send(csv);
});

router.get("/export/excel", async (req, res) => {
  const where = buildFilter(req.query);
  const delays = await prisma.delayData.findMany({ where, orderBy: { delayFrom: "desc" } });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Delay Report");
  sheet.columns = [
    { header: "Shop Description", key: "shopDesc", width: 25 },
    { header: "Equipment Name", key: "eqptName", width: 25 },
    { header: "Sub Equipment Name", key: "subEqptName", width: 25 },
    { header: "Agency", key: "agency", width: 18 },
    { header: "Delay From", key: "delayFrom", width: 24 },
    { header: "Delay Upto", key: "delayUpto", width: 24 },
    { header: "Delay Duration (mins)", key: "delayDuration", width: 18 },
    { header: "Delay Description", key: "delayDesc", width: 40 },
    { header: "Entered By", key: "enteredByName", width: 20 },
    { header: "Timestamp", key: "createdAt", width: 24 },
  ];

  delays.forEach((delay) => {
    sheet.addRow({
      shopDesc: delay.shopDesc,
      eqptName: delay.eqptName,
      subEqptName: delay.subEqptName,
      agency: delay.agency,
      delayFrom: delay.delayFrom.toISOString(),
      delayUpto: delay.delayUpto.toISOString(),
      delayDuration: delay.delayDuration,
      delayDesc: delay.delayDesc,
      enteredByName: delay.enteredByName,
      createdAt: delay.createdAt.toISOString(),
    });
  });

  const buffer = await workbook.xlsx.writeBuffer();
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=delay-report.xlsx");
  res.send(Buffer.from(buffer));
});

module.exports = router;

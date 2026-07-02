const express = require("express");
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");
const { auth, requireRole } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

router.use(auth);
router.use(requireRole("sys_admin"));

router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany({ orderBy: { empName: "asc" } });
  res.json(users);
});

router.get("/:id", async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) return res.status(404).json({ error: "User not found" });
  res.json(user);
});

router.post("/", async (req, res) => {
  const { empNo, empName, dept, designation, role, active } = req.body;
  if (!empNo || !empName || !dept || !designation || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const password = await bcrypt.hash("vsp123", 10);

  try {
    const user = await prisma.user.create({
      data: {
        empNo,
        empName,
        dept,
        designation,
        role,
        active: active ?? true,
        isFirstLogin: true,
        password,
      },
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: "Failed to create user. Employee number must be unique." });
  }
});

router.put("/:id", async (req, res) => {
  const { empNo, empName, dept, designation, role, active, password } = req.body;
  const existing = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: "User not found" });

  const data = {
    empNo: empNo ?? existing.empNo,
    empName: empName ?? existing.empName,
    dept: dept ?? existing.dept,
    designation: designation ?? existing.designation,
    role: role ?? existing.role,
    active: typeof active === "boolean" ? active : existing.active,
  };

  if (password) {
    data.password = await bcrypt.hash(password, 10);
  }

  try {
    const user = await prisma.user.update({ where: { id: req.params.id }, data });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: "Failed to update user" });
  }
});

module.exports = router;

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const { auth } = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// Demo accounts that should never require password change
const DEMO_ACCOUNTS = ["1001", "1002", "1003", "9999"];
const DEMO_PASSWORD = "vsp123";

router.post("/login", async (req, res) => {
  const { empNo, password } = req.body;
  if (!empNo || !password) {
    return res.status(400).json({ error: "Employee number and password required" });
  }

  const user = await prisma.user.findUnique({ where: { empNo } });
  if (!user || !user.active) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Demo accounts: authenticate with hardcoded password and ensure flags are correct
  if (DEMO_ACCOUNTS.includes(empNo)) {
    if (password !== DEMO_PASSWORD) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    
    // Ensure demo account has correct settings (reset if needed)
    if (user.isFirstLogin !== false) {
      await prisma.user.update({
        where: { id: user.id },
        data: { isFirstLogin: false },
      });
      user.isFirstLogin = false;
    }
  } else {
    // Regular users: use bcrypt comparison
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
  }

  const token = jwt.sign(
    {
      id: user.id,
      empNo: user.empNo,
      empName: user.empName,
      dept: user.dept,
      designation: user.designation,
      role: user.role,
      active: user.active,
      isFirstLogin: user.isFirstLogin ?? false,
      isDemoAccount: DEMO_ACCOUNTS.includes(empNo),
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  res.json({
    token,
    user: {
      id: user.id,
      empNo: user.empNo,
      empName: user.empName,
      dept: user.dept,
      designation: user.designation,
      role: user.role,
      active: user.active,
      isFirstLogin: user.isFirstLogin ?? false,
      isDemoAccount: DEMO_ACCOUNTS.includes(empNo),
    },
  });
});

router.get("/me", auth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: {
      id: true,
      empNo: true,
      empName: true,
      dept: true,
      designation: true,
      role: true,
      active: true,
      isFirstLogin: true,
    },
  });
  
  const isDemoAccount = user && DEMO_ACCOUNTS.includes(user.empNo);
  
  res.json({
    ...user,
    isDemoAccount: isDemoAccount ?? false,
  });
});

router.post("/change-password", auth, async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: "All password fields are required" });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  // Prevent demo accounts from changing their password
  if (DEMO_ACCOUNTS.includes(user.empNo)) {
    return res.status(403).json({ error: "Demo accounts cannot change their password" });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ error: "New password must be at least 6 characters" });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "New password and confirm password must match" });
  }

  // For regular users, prevent using the demo password
  if (newPassword === DEMO_PASSWORD) {
    return res.status(400).json({ error: "New password cannot be the default password" });
  }

  const validPassword = await bcrypt.compare(currentPassword, user.password);
  if (!validPassword) {
    return res.status(400).json({ error: "Current password is incorrect" });
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { password: hashedPassword, isFirstLogin: false },
  });

  res.json({ message: "Password changed successfully" });
});

module.exports = router;

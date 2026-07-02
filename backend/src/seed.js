require("dotenv").config();
const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Demo account identifiers that should never require password change
const DEMO_ACCOUNTS = ["1001", "1002", "1003", "9999"];

async function main() {
  const demoPassword = await bcrypt.hash("vsp123", 10);

  const users = [
    {
      empNo: "1001",
      empName: "Ravi Kumar",
      dept: "Mechanical Maintenance",
      designation: "Maintenance Engineer",
      role: "dept_user",
      active: true,
    },
    {
      empNo: "1002",
      empName: "Dr. Srinivas Rao",
      dept: "Mechanical Maintenance",
      designation: "Department Head",
      role: "dept_admin",
      active: true,
    },
    {
      empNo: "1003",
      empName: "PPM Operator",
      dept: "Planning & PPM",
      designation: "PPM User",
      role: "ppm_user",
      active: true,
    },
    {
      empNo: "9999",
      empName: "System Admin",
      dept: "IT",
      designation: "Administrator",
      role: "sys_admin",
      active: true,
    },
  ];

  for (const userData of users) {
    await prisma.user.upsert({
      where: { empNo: userData.empNo },
      update: {
        // Reset demo accounts back to default password and isFirstLogin false
        password: demoPassword,
        isFirstLogin: false,
      },
      create: {
        ...userData,
        password: demoPassword,
        isFirstLogin: false, // Demo accounts never require first-time password change
      },
    });
  }

  console.log("Seed complete. Demo logins (password: vsp123):");
  users.forEach((u) => console.log(`  ${u.role} (${u.empNo}): ${u.empName}`));
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

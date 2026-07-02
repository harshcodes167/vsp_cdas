require("dotenv").config();
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function seedDemoData() {
  // Clear existing delay data
  await prisma.delayData.deleteMany({});

  // Demo delays for realistic data
  const delays = [
    {
      shopCode: "BP",
      shopDesc: "Blast Furnace",
      eqptCode: "BF001",
      eqptName: "Blast Furnace Main",
      subEqptCode: "BF001-01",
      subEqptName: "Hot Blast Stove",
      agency: "Mechanical",
      delayFrom: new Date("2026-06-28T08:30:00"),
      delayUpto: new Date("2026-06-28T10:45:00"),
      delayDuration: 135,
      delayDesc: "Stove brick refractory maintenance scheduled",
      enteredBy: "1001",
      enteredByName: "Ravi Kumar",
    },
    {
      shopCode: "CO",
      shopDesc: "Coke Oven",
      eqptCode: "CO001",
      eqptName: "Coke Oven Battery",
      subEqptCode: "CO001-02",
      subEqptName: "Oven Door Mechanism",
      agency: "Electrical",
      delayFrom: new Date("2026-06-28T14:00:00"),
      delayUpto: new Date("2026-06-28T15:30:00"),
      delayDuration: 90,
      delayDesc: "Hydraulic system pressure regulation issue",
      enteredBy: "1002",
      enteredByName: "Dr. Srinivas Rao",
    },
    {
      shopCode: "SM",
      shopDesc: "Sinter Plant",
      eqptCode: "SP001",
      eqptName: "Sinter Machine",
      subEqptCode: "SP001-03",
      subEqptName: "Strand Drive System",
      agency: "Operations",
      delayFrom: new Date("2026-06-27T11:00:00"),
      delayUpto: new Date("2026-06-27T13:20:00"),
      delayDuration: 140,
      delayDesc: "Conveyor belt alignment correction",
      enteredBy: "1003",
      enteredByName: "PPM Operator",
    },
    {
      shopCode: "RM",
      shopDesc: "Rolling Mill",
      eqptCode: "RM001",
      eqptName: "Hot Rolling Mill",
      subEqptCode: "RM001-04",
      subEqptName: "Main Motor",
      agency: "Mechanical",
      delayFrom: new Date("2026-06-26T09:15:00"),
      delayUpto: new Date("2026-06-26T12:45:00"),
      delayDuration: 210,
      delayDesc: "Motor bearing replacement and calibration",
      enteredBy: "9999",
      enteredByName: "System Admin",
    },
    {
      shopCode: "BP",
      shopDesc: "Blast Furnace",
      eqptCode: "BF002",
      eqptName: "Turbo Blower",
      subEqptCode: "BF002-01",
      subEqptName: "Compressor Rotor",
      agency: "Shutdown",
      delayFrom: new Date("2026-06-25T16:00:00"),
      delayUpto: new Date("2026-06-25T18:30:00"),
      delayDuration: 150,
      delayDesc: "Planned shutdown for oil change and filter replacement",
      enteredBy: "1001",
      enteredByName: "Ravi Kumar",
    },
    {
      shopCode: "CO",
      shopDesc: "Coke Oven",
      eqptCode: "CO002",
      eqptName: "By-product Recovery",
      subEqptCode: "CO002-02",
      subEqptName: "Scrubber Unit",
      agency: "Electrical",
      delayFrom: new Date("2026-06-24T07:30:00"),
      delayUpto: new Date("2026-06-24T09:00:00"),
      delayDuration: 90,
      delayDesc: "Pump motor replacement",
      enteredBy: "1002",
      enteredByName: "Dr. Srinivas Rao",
    },
    {
      shopCode: "SM",
      shopDesc: "Sinter Plant",
      eqptCode: "SP002",
      eqptName: "Cooling Tower",
      subEqptCode: "SP002-03",
      subEqptName: "Fan Motor",
      agency: "Mechanical",
      delayFrom: new Date("2026-06-23T13:00:00"),
      delayUpto: new Date("2026-06-23T15:15:00"),
      delayDuration: 135,
      delayDesc: "Bearing lubrication and vibration check",
      enteredBy: "1003",
      enteredByName: "PPM Operator",
    },
    {
      shopCode: "RM",
      shopDesc: "Rolling Mill",
      eqptCode: "RM002",
      eqptName: "Conveyor System",
      subEqptCode: "RM002-04",
      subEqptName: "Idler Rollers",
      agency: "Operations",
      delayFrom: new Date("2026-06-29T06:00:00"),
      delayUpto: new Date("2026-06-29T07:45:00"),
      delayDuration: 105,
      delayDesc: "Roller bearing replacement",
      enteredBy: "9999",
      enteredByName: "System Admin",
    },
    {
      shopCode: "BP",
      shopDesc: "Blast Furnace",
      eqptCode: "BF003",
      eqptName: "Raw Material Handling",
      subEqptCode: "BF003-01",
      subEqptName: "Bucket Elevator",
      agency: "Mechanical",
      delayFrom: new Date("2026-06-29T10:30:00"),
      delayUpto: new Date("2026-06-29T12:00:00"),
      delayDuration: 90,
      delayDesc: "Chain inspection and tension adjustment",
      enteredBy: "1001",
      enteredByName: "Ravi Kumar",
    },
    {
      shopCode: "CO",
      shopDesc: "Coke Oven",
      eqptCode: "CO003",
      eqptName: "Crusher",
      subEqptCode: "CO003-02",
      subEqptName: "Jaw Crusher",
      agency: "Shutdown",
      delayFrom: new Date("2026-06-29T15:00:00"),
      delayUpto: new Date("2026-06-29T16:45:00"),
      delayDuration: 105,
      delayDesc: "Jaw plate replacement",
      enteredBy: "1002",
      enteredByName: "Dr. Srinivas Rao",
    },
  ];

  for (const delay of delays) {
    await prisma.delayData.create({
      data: {
        ...delay,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  }

  console.log("Demo delay data seeded successfully!");
}

seedDemoData()
  .catch((error) => {
    console.error("Error seeding demo data:", error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

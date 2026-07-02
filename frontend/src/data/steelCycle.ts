import type { SteelStep } from "@/components/animations/StorySlide";

export const STEEL_CYCLE: SteelStep[] = [
  {
    id: 1,
    title: "Raw Materials",
    description:
      "Iron ore, coking coal, and limestone arrive at Vizag Steel Plant. These raw materials are the foundation of every steel product manufactured at VSP.",
    icon: "⛏️",
    doodle: "M10,40 Q40,10 80,35 T150,30 M20,50 L60,20",
    color: "#f97316",
  },
  {
    id: 2,
    title: "Coke Making",
    description:
      "Coal is heated in coke ovens to produce coke — a fuel essential for the blast furnace. The coke ovens battery at VSP operates continuously.",
    icon: "🔥",
    doodle: "M5,50 Q30,5 60,40 Q90,5 120,45 T200,35",
    color: "#ef4444",
  },
  {
    id: 3,
    title: "Sintering",
    description:
      "Fine iron ore is agglomerated into sinter in the sinter plant. Sinter improves blast furnace productivity and reduces fuel consumption.",
    icon: "🧱",
    doodle: "M0,30 L40,30 L40,10 L80,10 L80,30 L120,30",
    color: "#eab308",
  },
  {
    id: 4,
    title: "Blast Furnace",
    description:
      "Sinter, coke, and limestone are charged into the blast furnace. Hot air blasts in, reducing iron ore to molten hot metal (pig iron).",
    icon: "🏭",
    doodle: "M20,50 L20,15 L50,5 L80,15 L80,50 M30,50 L30,25",
    color: "#3b82f6",
  },
  {
    id: 5,
    title: "LD Converter (BOF)",
    description:
      "Molten hot metal is converted to steel in the Linz-Donawitz converter. Oxygen is blown to remove carbon and impurities.",
    icon: "⚗️",
    doodle: "M40,50 L40,10 Q60,0 80,10 L80,50 M50,30 L70,30",
    color: "#22c55e",
  },
  {
    id: 6,
    title: "Continuous Casting",
    description:
      "Liquid steel is solidified into slabs, blooms, and billets through continuous casting machines — ready for further processing.",
    icon: "🔩",
    doodle: "M10,20 L10,45 L90,45 L90,20 M10,20 L90,20",
    color: "#a855f7",
  },
  {
    id: 7,
    title: "Hot Rolling",
    description:
      "Slabs and billets are reheated and passed through rolling mills to produce hot rolled coils, plates, and structural sections.",
    icon: "⚙️",
    doodle: "M0,35 C30,10 70,60 100,35 S170,10 200,35",
    color: "#06b6d4",
  },
  {
    id: 8,
    title: "Finished Steel Products",
    description:
      "After finishing and quality checks, VSP delivers TMT bars, wire rods, structurals, and plates — building India's infrastructure.",
    icon: "🏗️",
    doodle: "M20,45 L40,15 L60,45 L80,15 L100,45",
    color: "#f97316",
  },
];

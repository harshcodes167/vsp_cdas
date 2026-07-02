"use client";

import { motion } from "framer-motion";

const doodles = [
  { d: "M20,80 Q50,20 80,80 T140,80", x: "5%", y: "15%", color: "#f97316" },
  { d: "M10,50 L30,10 L50,50 Z", x: "85%", y: "20%", color: "#3b82f6" },
  { d: "M0,40 C20,0 60,0 80,40 S140,80 160,40", x: "75%", y: "65%", color: "#22c55e" },
  { d: "M20,20 L60,20 L40,60 Z", x: "10%", y: "70%", color: "#a855f7" },
  { d: "M0,30 Q40,0 80,30 T160,30", x: "45%", y: "8%", color: "#ef4444" },
];

export default function SketchDoodles() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {doodles.map((doodle, i) => (
        <motion.svg
          key={i}
          className="absolute h-24 w-24 md:h-32 md:w-32"
          style={{ left: doodle.x, top: doodle.y }}
          viewBox="0 0 160 80"
          fill="none"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 0.6, scale: 1, rotate: [0, 3, -3, 0] }}
          transition={{
            opacity: { delay: i * 0.3, duration: 0.6 },
            scale: { delay: i * 0.3, type: "spring" },
            rotate: { repeat: Infinity, duration: 4 + i, ease: "easeInOut" },
          }}
        >
          <motion.path
            d={doodle.d}
            stroke={doodle.color}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: i * 0.3 + 0.2, duration: 1.5, ease: "easeInOut" }}
          />
        </motion.svg>
      ))}

      {/* Steel plant doodle icons */}
      <motion.div
        className="absolute left-[20%] top-[40%] text-6xl opacity-30"
        animate={{ y: [0, -15, 0], rotate: [0, 5, 0] }}
        transition={{ repeat: Infinity, duration: 3 }}
      >
        ⚙️
      </motion.div>
      <motion.div
        className="absolute right-[25%] top-[35%] text-5xl opacity-30"
        animate={{ y: [0, 12, 0], rotate: [0, -8, 0] }}
        transition={{ repeat: Infinity, duration: 4, delay: 0.5 }}
      >
        🏭
      </motion.div>
      <motion.div
        className="absolute left-[55%] top-[75%] text-4xl opacity-25"
        animate={{ scale: [1, 1.2, 1] }}
        transition={{ repeat: Infinity, duration: 2.5 }}
      >
        🔥
      </motion.div>
    </div>
  );
}

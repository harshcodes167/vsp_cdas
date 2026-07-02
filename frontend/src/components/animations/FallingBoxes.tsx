"use client";

import { motion, type MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";
import { useEffect } from "react";

interface BoxItemProps {
  box: { id: number; x: number; delay: number; color: string; label: string; size: number };
  index: number;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
}

function BoxItem({ box, index, springX, springY }: BoxItemProps) {
  const parallaxX = useTransform(springX, [-1, 1], [-30 - index * 5, 30 + index * 5]);
  const parallaxY = useTransform(springY, [-1, 1], [-20 - index * 3, 20 + index * 3]);
  const rotate = useTransform(springX, [-1, 1], [-15 + index * 2, 15 - index * 2]);

  return (
    <motion.div
      className="absolute cursor-pointer"
      style={{
        left: `${box.x}%`,
        x: parallaxX,
        y: parallaxY,
        rotate,
        width: box.size,
        height: box.size,
      }}
      initial={{ y: -200, opacity: 0, rotate: -20 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{
        y: { delay: box.delay, type: "spring", stiffness: 120, damping: 12 },
        opacity: { delay: box.delay, duration: 0.4 },
      }}
      whileHover={{ scale: 1.15, zIndex: 10, rotate: 5 }}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-center rounded-xl border-2 bg-white p-2 shadow-lg"
        style={{ borderColor: box.color }}
      >
        <span className="text-2xl">📦</span>
        <span className="mt-1 text-center font-doodle text-xs leading-tight text-steel-700">
          {box.label}
        </span>
      </div>
    </motion.div>
  );
}

const STEEL_LABELS = ["Iron Ore", "Coke", "Limestone", "Slag", "Billet", "Coil", "Beam", "Plate"];

const BOXES = Array.from({ length: 12 }, (_, i) => ({
  id: i,
  x: 5 + (i % 4) * 23 + (i % 3) * 2,
  delay: i * 0.15,
  color: ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#ef4444", "#eab308"][i % 6],
  label: STEEL_LABELS[i % STEEL_LABELS.length],
  size: 70 + (i % 3) * 15,
}));

export default function FallingBoxes() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseX.set((e.clientX - cx) / cx);
      mouseY.set((e.clientY - cy) / cy);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mouseX, mouseY]);

  return (
    <div className="relative min-h-[500px] w-full overflow-hidden rounded-3xl border-2 border-dashed border-steel-300 bg-gradient-to-br from-slate-50 to-orange-50 p-6">
      <p className="mb-4 text-center font-doodle text-2xl text-steel-800">
        Move your cursor — watch the steel boxes dance!
      </p>
      <div className="relative h-[420px]">
        {BOXES.map((box, i) => (
          <BoxItem key={box.id} box={box} index={i} springX={springX} springY={springY} />
        ))}
      </div>
    </div>
  );
}

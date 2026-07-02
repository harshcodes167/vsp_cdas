"use client";

import { motion } from "framer-motion";

interface WalkingManProps {
  progress: number;
  label?: string;
}

export default function WalkingMan({ progress, label = "Workflow Progress" }: WalkingManProps) {
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-2 flex justify-between text-sm font-medium text-steel-700">
        <span className="font-doodle text-lg">{label}</span>
        <span className="font-mono">{clamped}%</span>
      </div>

      <div className="relative h-4 overflow-hidden rounded-full border-2 border-dashed border-orange-400 bg-orange-50">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-orange-400 to-red-500"
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </div>

      <div className="relative mt-2 h-16">
        <motion.div
          className="absolute bottom-0"
          animate={{ left: `calc(${clamped}% - 20px)` }}
          transition={{ duration: 1, ease: "easeOut" }}
        >
          <svg width="48" height="56" viewBox="0 0 48 56" className="drop-shadow-md">
            <circle cx="24" cy="10" r="8" fill="#1e293b" stroke="#f97316" strokeWidth="2" />
            <motion.line
              x1="24" y1="18" x2="24" y2="36"
              stroke="#1e293b" strokeWidth="3" strokeLinecap="round"
            />
            <motion.line
              x1="24" y1="24" x2="14" y2="32"
              stroke="#1e293b" strokeWidth="3" strokeLinecap="round"
              animate={{ rotate: [0, 20, 0, -20, 0] }}
              style={{ transformOrigin: "24px 24px" }}
              transition={{ repeat: Infinity, duration: 0.6 }}
            />
            <motion.line
              x1="24" y1="24" x2="34" y2="32"
              stroke="#1e293b" strokeWidth="3" strokeLinecap="round"
              animate={{ rotate: [0, -20, 0, 20, 0] }}
              style={{ transformOrigin: "24px 24px" }}
              transition={{ repeat: Infinity, duration: 0.6 }}
            />
            <motion.line
              x1="24" y1="36" x2="16" y2="52"
              stroke="#1e293b" strokeWidth="3" strokeLinecap="round"
              animate={{ rotate: [0, 25, 0, -25, 0] }}
              style={{ transformOrigin: "24px 36px" }}
              transition={{ repeat: Infinity, duration: 0.6 }}
            />
            <motion.line
              x1="24" y1="36" x2="32" y2="52"
              stroke="#1e293b" strokeWidth="3" strokeLinecap="round"
              animate={{ rotate: [0, -25, 0, 25, 0] }}
              style={{ transformOrigin: "24px 36px" }}
              transition={{ repeat: Infinity, duration: 0.6 }}
            />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}

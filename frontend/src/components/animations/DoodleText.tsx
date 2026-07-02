"use client";

import { motion } from "framer-motion";

interface DoodleTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export default function DoodleText({ text, className = "", delay = 0 }: DoodleTextProps) {
  return (
    <motion.h1
      className={`font-doodle text-4xl md:text-6xl lg:text-7xl ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, type: "spring", stiffness: 80 }}
    >
      {text.split("").map((char, i) => (
        <motion.span
          key={`${char}-${i}`}
          initial={{ opacity: 0, y: 20, rotate: -5 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{
            delay: delay + i * 0.04,
            type: "spring",
            stiffness: 200,
            damping: 12,
          }}
          className="inline-block"
          style={{ display: char === " " ? "inline" : "inline-block" }}
        >
          {char === " " ? "\u00A0" : char}
        </motion.span>
      ))}
    </motion.h1>
  );
}

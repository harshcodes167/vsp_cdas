"use client";

import { AnimatePresence, motion } from "framer-motion";

export interface SteelStep {
  id: number;
  title: string;
  description: string;
  icon: string;
  doodle: string;
  color: string;
}

interface StorySlideProps {
  step: SteelStep;
  direction: number;
}

export default function StorySlide({ step, direction }: StorySlideProps) {
  const variants = {
    enter: (d: number) => ({ x: d > 0 ? 300 : -300, opacity: 0, scale: 0.9 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({ x: d < 0 ? 300 : -300, opacity: 0, scale: 0.9 }),
  };

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={step.id}
        custom={direction}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="flex w-full flex-col items-center gap-8 md:flex-row md:gap-12"
      >
        <motion.div
          className="flex h-48 w-48 items-center justify-center rounded-3xl border-4 border-dashed text-7xl shadow-xl md:h-56 md:w-56"
          style={{ borderColor: step.color, backgroundColor: `${step.color}15` }}
          animate={{ rotate: [0, 3, -3, 0], y: [0, -8, 0] }}
          transition={{ repeat: Infinity, duration: 3 }}
        >
          {step.icon}
        </motion.div>

        <div className="flex-1 text-center md:text-left">
          <motion.span
            className="font-doodle text-sm uppercase tracking-widest"
            style={{ color: step.color }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            Step {step.id} of 8
          </motion.span>

          <motion.h2
            className="mt-2 font-doodle text-3xl md:text-5xl text-steel-900"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {step.title}
          </motion.h2>

          <motion.p
            className="mt-4 text-lg leading-relaxed text-steel-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            {step.description}
          </motion.p>

          <motion.svg
            viewBox="0 0 300 60"
            className="mt-6 h-12 w-full max-w-md"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
          >
            <motion.path
              d={step.doodle}
              fill="none"
              stroke={step.color}
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ delay: 0.6, duration: 1.2 }}
            />
          </motion.svg>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

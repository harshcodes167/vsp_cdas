"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import StorySlide from "@/components/animations/StorySlide";
import WalkingMan from "@/components/animations/WalkingMan";
import { STEEL_CYCLE } from "@/data/steelCycle";

export default function StoryTimePage() {
  const [current, setCurrent] = useState(0);
  const [direction, setDirection] = useState(0);

  const step = STEEL_CYCLE[current];
  const progress = Math.round(((current + 1) / STEEL_CYCLE.length) * 100);

  const go = (dir: number) => {
    setDirection(dir);
    setCurrent((prev) => Math.max(0, Math.min(STEEL_CYCLE.length - 1, prev + dir)));
  };

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12 text-center"
        >
          <p className="font-doodle text-xl text-orange-500">Story Time</p>
          <h1 className="font-doodle text-4xl text-steel-900 md:text-6xl">
            Steel Manufacturing Cycle
          </h1>
          <p className="mt-4 text-steel-600">
            From raw materials to finished steel — the VSP journey, one doodle at a time
          </p>
        </motion.div>

        <div className="mb-8 rounded-3xl border-2 border-dashed border-orange-300 bg-white p-8 md:p-12">
          <StorySlide step={step} direction={direction} />
        </div>

        <div className="mb-8">
          <WalkingMan progress={progress} label={`Step ${current + 1} of ${STEEL_CYCLE.length}`} />
        </div>

        <div className="flex items-center justify-between">
          <button
            onClick={() => go(-1)}
            disabled={current === 0}
            className="flex items-center gap-2 rounded-full border-2 border-steel-300 px-5 py-2 font-doodle text-lg disabled:opacity-30 hover:border-orange-400"
          >
            <ChevronLeft size={20} /> Previous
          </button>

          <div className="flex gap-2">
            {STEEL_CYCLE.map((s, i) => (
              <button
                key={s.id}
                onClick={() => {
                  setDirection(i > current ? 1 : -1);
                  setCurrent(i);
                }}
                className={`h-3 w-3 rounded-full transition-all ${
                  i === current ? "w-8 bg-orange-500" : "bg-steel-300 hover:bg-orange-300"
                }`}
              />
            ))}
          </div>

          <button
            onClick={() => go(1)}
            disabled={current === STEEL_CYCLE.length - 1}
            className="flex items-center gap-2 rounded-full bg-orange-500 px-5 py-2 font-doodle text-lg text-white disabled:opacity-30 hover:bg-orange-600"
          >
            Next <ChevronRight size={20} />
          </button>
        </div>

        {/* Timeline doodle */}
        <motion.div
          className="mt-16 overflow-x-auto"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="flex min-w-max gap-4 pb-4">
            {STEEL_CYCLE.map((s, i) => (
              <motion.button
                key={s.id}
                onClick={() => {
                  setDirection(i > current ? 1 : -1);
                  setCurrent(i);
                }}
                whileHover={{ scale: 1.05, rotate: 2 }}
                className={`flex w-36 flex-col items-center rounded-xl border-2 border-dashed p-4 transition ${
                  i === current ? "border-orange-500 bg-orange-50" : "border-steel-200 bg-white"
                }`}
              >
                <span className="text-3xl">{s.icon}</span>
                <span className="mt-2 text-center font-doodle text-sm text-steel-700">{s.title}</span>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

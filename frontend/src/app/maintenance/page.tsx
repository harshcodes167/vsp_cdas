"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { dashboardApi } from "@/lib/api";
import type { ChartData } from "@/lib/types";
import WalkingMan from "@/components/animations/WalkingMan";

const modules = [
  {
    href: "/maintenance/delay-entry",
    icon: "📝",
    title: "Delay Entry",
    desc: "Record equipment delays quickly and accurately",
    roles: ["dept_user", "dept_admin", "ppm_user", "ppm_admin", "sys_admin"],
    color: "#f97316",
  },
  {
    href: "/maintenance/delay-reports",
    icon: "📊",
    title: "Delay Reports",
    desc: "Filter, export, and print delay records",
    roles: ["dept_user", "dept_admin", "ppm_user", "ppm_admin", "sys_admin"],
    color: "#3b82f6",
  },
  {
    href: "/maintenance/equipment-master",
    icon: "🧰",
    title: "Equipment Master",
    desc: "Maintain shops, equipment, and sub-equipment",
    roles: ["sys_admin", "dept_admin", "ppm_admin"],
    color: "#22c55e",
  },
  {
    href: "/maintenance/user-management",
    icon: "👥",
    title: "User Management",
    desc: "Create users, assign roles, and update status",
    roles: ["sys_admin"],
    color: "#a855f7",
  },
];

export default function MaintenancePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalDelays: 0, todaysDelays: 0, monthDelays: 0, activeUsers: 0, totalEquipment: 0, agencyDelays: {} });
  const [charts, setCharts] = useState<ChartData | null>(null);

  useEffect(() => {
    if (user) {
      dashboardApi.stats().then(setStats).catch(() => {});
      dashboardApi.charts().then(setCharts).catch(() => setCharts(null));
    }
  }, [user]);

  const workflowProgress = stats.totalDelays > 0 ? Math.round((stats.todaysDelays / Math.max(stats.totalDelays, 1)) * 100) : 0;

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <h1 className="font-doodle text-4xl text-steel-900 md:text-5xl">CDAS Dashboard</h1>
          <p className="mt-3 text-steel-600">
            Centralized Delay Analysis System for Vizag Steel Plant equipment monitoring.
          </p>
        </motion.div>

        {!user && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-8 rounded-2xl border-2 border-dashed border-orange-400 bg-orange-50 p-6 text-center"
          >
            <p className="font-doodle text-xl text-orange-700">Please login to access CDAS modules</p>
            <Link href="/login" className="mt-4 inline-block rounded-full bg-orange-500 px-6 py-2 font-doodle text-white hover:bg-orange-600">
              Login Now
            </Link>
          </motion.div>
        )}

        {user && (
          <>
            <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                { label: "Total Delays", value: stats.totalDelays, icon: "📊" },
                { label: "Today's Delays", value: stats.todaysDelays, icon: "⏳" },
                { label: "This Month", value: stats.monthDelays, icon: "🗓️" },
                { label: "Active Users", value: stats.activeUsers, icon: "👥" },
                { label: "Total Equipment", value: stats.totalEquipment, icon: "🏭" },
              ].map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-xl border-2 border-dashed border-steel-200 bg-white p-4 text-center"
                >
                  <span className="text-2xl">{s.icon}</span>
                  <p className="mt-1 font-doodle text-2xl text-steel-900">{s.value}</p>
                  <p className="text-xs text-steel-500">{s.label}</p>
                </motion.div>
              ))}
            </div>

            <div className="mb-12">
              <WalkingMan progress={workflowProgress} label="Delay Capture Momentum" />
            </div>
          </>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod, i) => {
            const allowed = !user || mod.roles.includes(user.role);
            return (
              <motion.div
                key={mod.href}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={allowed ? { y: -6, rotate: 1 } : {}}
              >
                {allowed ? (
                  <Link
                    href={mod.href}
                    className="block h-full rounded-2xl border-2 border-dashed bg-white p-6 shadow-sm transition hover:shadow-md"
                    style={{ borderColor: mod.color }}
                  >
                    <span className="text-4xl">{mod.icon}</span>
                    <h3 className="mt-3 font-doodle text-2xl text-steel-800">{mod.title}</h3>
                    <p className="mt-2 text-sm text-steel-500">{mod.desc}</p>
                  </Link>
                ) : (
                  <div className="h-full rounded-2xl border-2 border-dashed border-steel-200 bg-steel-50 p-6 opacity-50">
                    <span className="text-4xl">{mod.icon}</span>
                    <h3 className="mt-3 font-doodle text-2xl text-steel-400">{mod.title}</h3>
                    <p className="mt-2 text-sm text-steel-400">{mod.desc}</p>
                    <p className="mt-2 text-xs text-steel-400">Login as {mod.roles.join("/")} to access</p>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

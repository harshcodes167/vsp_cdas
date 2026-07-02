"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { dashboardApi } from "@/lib/api";
import type { DashboardStats } from "@/lib/types";
import KPICard from "@/components/KPICard";

export default function Home() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [time, setTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user) {
      dashboardApi.stats().then(setStats).catch(() => {});
    }
  }, [user]);

  const departments = [
    {
      name: "Mechanical",
      delays: stats?.agencyDelays?.Mechanical || 0,
      color: "blue",
      icon: "⚙️",
    },
    {
      name: "Electrical",
      delays: stats?.agencyDelays?.Electrical || 0,
      color: "yellow",
      icon: "⚡",
    },
    {
      name: "Operations",
      delays: stats?.agencyDelays?.Operations || 0,
      color: "green",
      icon: "🔧",
    },
    {
      name: "Shutdown",
      delays: stats?.agencyDelays?.Shutdown || 0,
      color: "red",
      icon: "🛑",
    },
  ];

  const quickActions = [
    {
      href: "/maintenance/delay-entry",
      icon: "📝",
      title: "Enter Delay",
      desc: "Log a new delay event",
      color: "orange",
    },
    {
      href: "/maintenance/delay-reports",
      icon: "📊",
      title: "View Reports",
      desc: "Analyze delay data",
      color: "blue",
    },
    {
      href: "/maintenance/equipment-master",
      icon: "🧰",
      title: "Equipment Master",
      desc: "Manage equipment",
      color: "green",
    },
    {
      href: "/maintenance/user-management",
      icon: "👥",
      title: "User Management",
      desc: "Manage system users",
      color: "purple",
    },
  ];

  return (
    <div className="paper-bg min-h-screen">
      {/* Hero Section */}
      <section className="relative border-b-2 border-dashed border-steel-200 bg-gradient-to-b from-white to-transparent px-4 py-12 md:px-8 md:py-16">
        <div className="mx-auto max-w-7xl">
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm font-semibold text-orange-600">Vizag Steel Plant</p>
            <h1 className="mt-2 font-doodle text-4xl font-bold text-steel-900 md:text-5xl">
              Centralized Delay Analysis System
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-steel-600">
              Capturing delays of all critical equipment across Vizag Steel Plant for real-time monitoring and analysis.
            </p>
          </motion.div>

          {/* User Info & Time */}
          {user && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-4"
            >
              <div className="rounded-xl bg-white px-4 py-3 shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-300">
                <p className="text-xs text-steel-600">Current User</p>
                <p className="mt-1 font-semibold text-steel-900">{user.empName}</p>
              </div>
              <div className="rounded-xl bg-white px-4 py-3 shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-300">
                <p className="text-xs text-steel-600">Role</p>
                <p className="mt-1 font-semibold text-steel-900 capitalize">{user.role.replace("_", " ")}</p>
              </div>
              <div className="rounded-xl bg-white px-4 py-3 shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-300">
                <p className="text-xs text-steel-600">Department</p>
                <p className="mt-1 font-semibold text-steel-900">{user.dept}</p>
              </div>
              <div className="rounded-xl bg-white px-4 py-3 shadow-sm transition-transform duration-300 ease-out hover:-translate-y-1 hover:shadow-xl focus-within:outline-none focus-within:ring-2 focus-within:ring-orange-300">
                <p className="text-xs text-steel-600">Current Time</p>
                <p className="mt-1 font-semibold text-orange-600 font-mono">{time}</p>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* Quick Statistics */}
      {user && stats && (
        <section className="px-4 py-12 md:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-6 text-xl font-semibold text-steel-900">Quick Statistics</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <KPICard
                icon="📊"
                label="Total Delays"
                value={stats.totalDelays}
                color="blue"
                delay={0}
              />
              <KPICard
                icon="⏳"
                label="Today's Delays"
                value={stats.todaysDelays}
                color="orange"
                delay={0.1}
              />
              <KPICard
                icon="📅"
                label="This Month"
                value={stats.monthDelays}
                color="green"
                delay={0.2}
              />
              <KPICard
                icon="👥"
                label="Active Users"
                value={stats.activeUsers}
                color="purple"
                delay={0.3}
              />
              <KPICard
                icon="🏭"
                label="Total Equipment"
                value={stats.totalEquipment}
                color="cyan"
                delay={0.4}
              />
              <KPICard
                icon="⚠️"
                label="Avg Delay Rate"
                value={`${((stats.todaysDelays / Math.max(stats.totalDelays, 1)) * 100).toFixed(1)}%`}
                color="red"
                delay={0.5}
              />
            </div>
          </div>
        </section>
      )}

      {/* Department Overview */}
      {user && (
        <section className="border-t-2 border-dashed border-steel-200 px-4 py-12 md:px-8">
          <div className="mx-auto max-w-7xl">
            <h2 className="mb-6 text-xl font-semibold text-steel-900">Department Overview</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {departments.map((dept, i) => (
                <motion.div
                  key={dept.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -4 }}
                  className={`rounded-2xl border-2 border-dashed ${
                    dept.color === "blue"
                      ? "border-blue-300 bg-blue-50"
                      : dept.color === "yellow"
                        ? "border-yellow-300 bg-yellow-50"
                        : dept.color === "green"
                          ? "border-green-300 bg-green-50"
                          : "border-red-300 bg-red-50"
                  } p-6`}
                >
                  <p className="text-3xl">{dept.icon}</p>
                  <h3 className="mt-3 font-semibold text-steel-900">{dept.name}</h3>
                  <p
                    className={`mt-2 text-2xl font-bold ${
                      dept.color === "blue"
                        ? "text-blue-700"
                        : dept.color === "yellow"
                          ? "text-yellow-700"
                          : dept.color === "green"
                            ? "text-green-700"
                            : "text-red-700"
                    }`}
                  >
                    {dept.delays} delays
                  </p>
                  <p className="mt-1 text-sm text-steel-600">Recent delay events</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="border-t-2 border-dashed border-steel-200 px-4 py-12 md:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-6 text-xl font-semibold text-steel-900">Quick Actions</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {quickActions.map((action, i) => (
              <motion.div
                key={action.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group"
              >
                <Link
                  href={action.href}
                  className={`block rounded-2xl border-2 border-dashed p-6 transition duration-300 ease-out hover:shadow-xl hover:border-orange-300 ${
                    action.color === "orange"
                      ? "border-orange-300 bg-orange-50 hover:bg-orange-50"
                      : action.color === "blue"
                        ? "border-blue-300 bg-blue-50 hover:bg-blue-50"
                        : action.color === "green"
                          ? "border-green-300 bg-green-50 hover:bg-green-50"
                          : "border-purple-300 bg-purple-50 hover:bg-purple-50"
                  }`}
                >
                  <p className="text-3xl transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3">{action.icon}</p>
                  <h3 className="mt-3 font-semibold text-steel-900">{action.title}</h3>
                  <p className="mt-1 text-sm text-steel-600">{action.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      {!user && (
        <section className="border-t-2 border-dashed border-steel-200 px-4 py-12 md:px-8">
          <div className="mx-auto max-w-7xl text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-3xl border-2 border-dashed border-orange-300 bg-orange-50 p-12"
            >
              <h2 className="text-3xl font-bold text-steel-900">Ready to get started?</h2>
              <p className="mt-3 text-steel-600">Login to access the complete Centralized Delay Analysis System</p>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6 flex justify-center gap-4"
              >
                <Link
                  href="/login"
                  className="rounded-full bg-orange-500 px-8 py-3 font-semibold text-white shadow-lg hover:bg-orange-600"
                >
                  Login to CDAS →
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>
      )}
    </div>
  );
}

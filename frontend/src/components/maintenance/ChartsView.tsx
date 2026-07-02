"use client";

import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { ChartData } from "@/lib/types";

interface ChartsViewProps {
  data: ChartData | null;
  loading: boolean;
}

const COLORS = ["#f97316", "#3b82f6", "#22c55e", "#a855f7", "#ef4444", "#06b6d4", "#f59e0b"];

export default function ChartsView({ data, loading }: ChartsViewProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-steel-500">Loading charts...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-steel-500">No data available for charts</p>
      </div>
    );
  }

  // Calculate average delay
  const totalDelays =
    data.totalDelayHoursByShop?.reduce((sum, item) => sum + item.hours, 0) || 0;
  const delayCount = data.delaysByShop?.reduce((sum, item) => sum + item.value, 0) || 0;
  const avgDelay = delayCount > 0 ? (totalDelays / delayCount).toFixed(2) : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6"
    >
      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 p-6"
        >
          <p className="text-sm text-orange-700">Total Delay Hours</p>
          <p className="mt-2 text-3xl font-bold text-orange-900">{totalDelays.toFixed(1)}</p>
          <p className="mt-1 text-xs text-orange-600">hours</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-2xl border-2 border-dashed border-blue-300 bg-blue-50 p-6"
        >
          <p className="text-sm text-blue-700">Total Delay Records</p>
          <p className="mt-2 text-3xl font-bold text-blue-900">{delayCount}</p>
          <p className="mt-1 text-xs text-blue-600">events</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border-2 border-dashed border-green-300 bg-green-50 p-6"
        >
          <p className="text-sm text-green-700">Average Delay Duration</p>
          <p className="mt-2 text-3xl font-bold text-green-900">{avgDelay}</p>
          <p className="mt-1 text-xs text-green-600">hours per event</p>
        </motion.div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Delay by Department (Bar Chart) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6"
        >
          <h3 className="mb-4 font-semibold text-steel-900">Delay Count by Department</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.delaysByShop || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="shop"
                tick={{ fill: "#64748b", fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "2px dashed #cbd5e1",
                  borderRadius: "8px",
                }}
                cursor={{ fill: "rgba(249, 115, 22, 0.1)" }}
              />
              <Bar dataKey="value" fill="#f97316" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* 2. Delay by Agency (Pie Chart) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6"
        >
          <h3 className="mb-4 font-semibold text-steel-900">Delay Distribution by Agency</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data.delaysByAgency || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => {
                  const payload = (entry as any).payload || {};
                  const labelText = payload.agency ?? payload.name ?? "";
                  return `${labelText} (${entry.value})`;
                }}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {(data.delaysByAgency || []).map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "2px dashed #cbd5e1",
                  borderRadius: "8px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>

        {/* 3. Weekly Delay Trend (Line Chart) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6 lg:col-span-2"
        >
          <h3 className="mb-4 font-semibold text-steel-900">Monthly Delay Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.monthlyDelayTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="month"
                tick={{ fill: "#64748b", fontSize: 12 }}
                stroke="#cbd5e1"
              />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} stroke="#cbd5e1" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "2px dashed #cbd5e1",
                  borderRadius: "8px",
                }}
                cursor={{ stroke: "#f97316", strokeWidth: 2 }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="hours"
                stroke="#f97316"
                strokeWidth={3}
                dot={{ fill: "#f97316", r: 5 }}
                activeDot={{ r: 7 }}
                name="Delay Hours"
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        {/* 4. Monthly Delay Summary (Area Chart) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6 lg:col-span-2"
        >
          <h3 className="mb-4 font-semibold text-steel-900">Total Delay Hours by Department</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={data.totalDelayHoursByShop || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="shop"
                tick={{ fill: "#64748b", fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "2px dashed #cbd5e1",
                  borderRadius: "8px",
                }}
              />
              <Area
                type="monotone"
                dataKey="hours"
                fill="rgba(249, 115, 22, 0.2)"
                stroke="#f97316"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* 5. Top 10 Equipment (Horizontal Bar Chart) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6 lg:col-span-2"
        >
          <h3 className="mb-4 font-semibold text-steel-900">Top 10 Equipment with Highest Delays</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={data.topDelayedEquipment || []}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 300, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey="eqptName"
                tick={{ fill: "#64748b", fontSize: 11 }}
                width={290}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#f8fafc",
                  border: "2px dashed #cbd5e1",
                  borderRadius: "8px",
                }}
              />
              <Bar dataKey="hours" fill="#3b82f6" radius={[0, 8, 8, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </motion.div>
  );
}

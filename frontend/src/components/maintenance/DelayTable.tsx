"use client";

import { motion } from "framer-motion";
import type { DelayData } from "@/lib/types";

interface DelayTableProps {
  items: DelayData[];
  loading: boolean;
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

export default function DelayTable({
  items,
  loading,
  page,
  pageSize,
  total,
  onPageChange,
}: DelayTableProps) {
  const totalPages = Math.ceil(total / pageSize);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString("en-IN", {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDuration = (minutes: number) => {
    if (minutes < 60) return `${minutes} min`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="rounded-2xl border-2 border-dashed border-steel-200 bg-white p-6 shadow-sm"
    >
      <h2 className="mb-4 font-semibold text-steel-900">Delay Records</h2>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-steel-200 text-sm">
          <thead className="sticky top-0 bg-steel-50">
            <tr>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Shop</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Equipment</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Sub Equipment</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Agency</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Delay From</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Delay Upto</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Duration</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Description</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Entered By</th>
              <th className="px-4 py-3 text-left font-semibold text-steel-700">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-steel-100">
            {items.map((delay, index) => (
              <motion.tr
                key={delay.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.05 }}
                className={index % 2 === 0 ? "bg-white" : "bg-steel-50 bg-opacity-40"}
                whileHover={{ backgroundColor: "rgba(249, 115, 22, 0.05)" }}
              >
                <td className="px-4 py-3 font-medium text-steel-900">{delay.shopDesc}</td>
                <td className="px-4 py-3 text-steel-700">{delay.eqptName}</td>
                <td className="px-4 py-3 text-steel-600">{delay.subEqptName}</td>
                <td className="px-4 py-3">
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${
                      delay.agency === "Mechanical"
                        ? "bg-blue-100 text-blue-700"
                        : delay.agency === "Electrical"
                          ? "bg-yellow-100 text-yellow-700"
                          : delay.agency === "Operations"
                            ? "bg-green-100 text-green-700"
                            : "bg-purple-100 text-purple-700"
                    }`}
                  >
                    {delay.agency}
                  </span>
                </td>
                <td className="px-4 py-3 text-steel-600 text-xs">{formatDate(delay.delayFrom)}</td>
                <td className="px-4 py-3 text-steel-600 text-xs">{formatDate(delay.delayUpto)}</td>
                <td className="px-4 py-3 font-medium text-steel-900">
                  {formatDuration(delay.delayDuration)}
                </td>
                <td className="max-w-xs px-4 py-3 text-steel-600 truncate" title={delay.delayDesc}>
                  {delay.delayDesc}
                </td>
                <td className="px-4 py-3 text-steel-700">{delay.enteredByName}</td>
                <td className="px-4 py-3 text-steel-600 text-xs">{formatDate(delay.createdAt)}</td>
              </motion.tr>
            ))}
          </tbody>
        </table>

        {items.length === 0 && (
          <div className="flex items-center justify-center py-12">
            <p className="text-center text-steel-500">
              {loading ? "Loading delay records..." : "No delay records found. Try adjusting your filters."}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-steel-600">
          Showing {items.length === 0 ? 0 : (page - 1) * pageSize + 1} to{" "}
          {Math.min(page * pageSize, total)} of {total} records
        </p>
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onPageChange(page - 1)}
            disabled={page === 1}
            className="rounded-lg border-2 border-dashed border-steel-300 bg-white px-4 py-2 text-sm font-medium text-steel-700 hover:border-orange-400 disabled:opacity-50"
          >
            ← Previous
          </motion.button>

          <span className="text-sm font-medium text-steel-700">
            Page {page} of {totalPages || 1}
          </span>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onPageChange(page + 1)}
            disabled={page >= totalPages || items.length === 0}
            className="rounded-lg border-2 border-dashed border-steel-300 bg-white px-4 py-2 text-sm font-medium text-steel-700 hover:border-orange-400 disabled:opacity-50"
          >
            Next →
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

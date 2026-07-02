"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { equipmentApi } from "@/lib/api";

interface FilterPanelProps {
  shopDesc: string;
  fromDate: string;
  toDate: string;
  search: string;
  minDuration: string;
  maxDuration: string;
  agencies: string[];
  onShopChange: (shop: string) => void;
  onFromDateChange: (date: string) => void;
  onToDateChange: (date: string) => void;
  onSearchChange: (search: string) => void;
  onMinDurationChange: (duration: string) => void;
  onMaxDurationChange: (duration: string) => void;
  onAgenciesChange: (agencies: string[]) => void;
  onSearch: () => void;
  onReset: () => void;
  loading?: boolean;
}

const AGENCIES = ["Mechanical", "Electrical", "Operations", "Shutdown"];

export default function FilterPanel({
  shopDesc,
  fromDate,
  toDate,
  search,
  minDuration,
  maxDuration,
  agencies,
  onShopChange,
  onFromDateChange,
  onToDateChange,
  onSearchChange,
  onMinDurationChange,
  onMaxDurationChange,
  onAgenciesChange,
  onSearch,
  onReset,
  loading = false,
}: FilterPanelProps) {
  const [shops, setShops] = useState<Array<{ shopCode: string; shopDesc: string }>>([]);

  useEffect(() => {
    equipmentApi.shops().then(setShops).catch(() => setShops([]));
  }, []);

  const toggleAgency = (agency: string) => {
    onAgenciesChange(
      agencies.includes(agency) ? agencies.filter((a) => a !== agency) : [...agencies, agency]
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[32px] border border-steel-200 bg-white/85 p-7 shadow-[0_30px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-all duration-300 md:p-8"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-steel-900">Filter Delays</h2>
          <p className="mt-1 text-sm text-steel-500">Refine delay results with real shop data, agency buttons, and duration ranges.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onSearch}
            className="rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(249,115,22,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-orange-300 disabled:opacity-50"
            disabled={loading}
          >
            Apply filters
          </button>
          <button
            type="button"
            onClick={onReset}
            className="rounded-full border border-steel-200 bg-white px-6 py-3 text-sm font-semibold text-steel-700 shadow-sm transition hover:border-orange-400 hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-steel-200"
          >
            Reset
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Shop Description */}
        <label className="block">
          <span className="text-sm font-medium text-steel-700">Shop Description</span>
          <select
            value={shopDesc}
            onChange={(e) => onShopChange(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          >
            <option value="ALL">All Shops</option>
            {shops.map((shop) => (
              <option key={shop.shopCode} value={shop.shopDesc}>
                {shop.shopDesc}
              </option>
            ))}
          </select>
        </label>

        {/* From Date */}
        <label className="block">
          <span className="text-sm font-medium text-steel-700">From Date</span>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => onFromDateChange(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          />
        </label>

        {/* To Date */}
        <label className="block">
          <span className="text-sm font-medium text-steel-700">To Date</span>
          <input
            type="date"
            value={toDate}
            onChange={(e) => onToDateChange(e.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          />
        </label>

        {/* Search */}
        <label className="block">
          <span className="text-sm font-medium text-steel-700">Search</span>
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Equipment, agency..."
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          />
        </label>
      </div>

      {/* Agency Selection */}
      <div className="mt-4">
        <span className="text-sm font-medium text-steel-700">Agency</span>
        <div className="mt-3 flex flex-wrap gap-2">
          {AGENCIES.map((agency) => (
            <button
              key={agency}
              type="button"
              onClick={() => toggleAgency(agency)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                agencies.includes(agency)
                  ? "bg-orange-500 text-white"
                  : "border-2 border-dashed border-steel-300 bg-white text-steel-700 hover:border-orange-400"
              }`}
            >
              {agency}
            </button>
          ))}
        </div>
      </div>

      {/* Duration Range */}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium text-steel-700">Min Delay Duration (mins)</span>
          <input
            type="number"
            value={minDuration}
            onChange={(e) => onMinDurationChange(e.target.value)}
            placeholder="0"
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-steel-700">Max Delay Duration (mins)</span>
          <input
            type="number"
            value={maxDuration}
            onChange={(e) => onMaxDurationChange(e.target.value)}
            placeholder="Unlimited"
            className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-2.5 text-sm focus:border-orange-400 focus:outline-none"
          />
        </label>
      </div>

    </motion.div>
  );
}

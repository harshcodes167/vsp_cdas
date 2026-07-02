"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Download, FileSpreadsheet, FileText, Printer, RotateCw } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { delayApi, dashboardApi } from "@/lib/api";
import type { DelayData, ChartData } from "@/lib/types";
import KPICard from "@/components/KPICard";
import FilterPanel from "@/components/maintenance/DelayReportFilters";
import DelayTable from "@/components/maintenance/DelayTable";
import ChartsView from "@/components/maintenance/ChartsView";

function downloadFile(data: Blob, filename: string) {
  const url = window.URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export default function DelayReportsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<DelayData[]>([]);
  const [search, setSearch] = useState("");
  const [shopDesc, setShopDesc] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [minDuration, setMinDuration] = useState("");
  const [maxDuration, setMaxDuration] = useState("");
  const [agencies, setAgencies] = useState<string[]>([]);
  const [view, setView] = useState<"table" | "charts">("table");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [chartsLoading, setChartsLoading] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  const PAGE_SIZE = 20;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setExportMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExportMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const loadDelays = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    try {
      const params: Record<string, string | number> = {
        page,
        limit: PAGE_SIZE,
        shopDesc,
        search,
        fromDate,
        toDate,
      };
      if (minDuration) params.minDuration = parseInt(minDuration);
      if (maxDuration) params.maxDuration = parseInt(maxDuration);
      if (agencies.length > 0) params.agencies = agencies.join(",");

      const data = await delayApi.list(params);
      setItems(data.items);
      setTotal(data.total);
    } catch {
      setError("Unable to load delay report data.");
    } finally {
      setLoading(false);
    }
  }, [user, page, shopDesc, search, fromDate, toDate, minDuration, maxDuration, agencies]);

  const loadCharts = useCallback(async () => {
    setChartsLoading(true);
    try {
      const params: Record<string, string> = { shopDesc };
      if (fromDate) params.fromDate = fromDate;
      if (toDate) params.toDate = toDate;
      const data = await dashboardApi.charts(params);
      setChartData(data);
    } catch {
      setChartData(null);
    } finally {
      setChartsLoading(false);
    }
  }, [shopDesc, fromDate, toDate]);

  useEffect(() => {
    if (user) {
      loadDelays();
    }
  }, [user, loadDelays]);

  const handleSearch = () => {
    setPage(1);
    loadDelays();
    if (view === "charts") {
      loadCharts();
    }
  };

  const handleReset = () => {
    setShopDesc("ALL");
    setSearch("");
    setFromDate("");
    setToDate("");
    setMinDuration("");
    setMaxDuration("");
    setAgencies([]);
    setPage(1);
  };

  const handleExport = async (format: "csv" | "excel" | "pdf" | "print") => {
    setExportMenuOpen(false);
    if (format === "pdf" || format === "print") {
      window.print();
      return;
    }

    setLoading(true);
    setError("");

    try {
      const params: Record<string, string | number> = {
        shopDesc,
        search,
        fromDate,
        toDate,
      };
      if (minDuration) params.minDuration = parseInt(minDuration);
      if (maxDuration) params.maxDuration = parseInt(maxDuration);
      if (agencies.length > 0) params.agencies = agencies.join(",");

      const blob =
        format === "csv"
          ? await delayApi.exportCsv(params)
          : await delayApi.exportExcel(params);
      downloadFile(blob, `delay-report.${format === "csv" ? "csv" : "xlsx"}`);
    } catch {
      setError("Export failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="paper-bg min-h-[70vh] px-4 py-16 text-center">
        <h1 className="font-doodle text-4xl text-steel-900">Authentication Required</h1>
        <p className="mt-3 text-steel-500">Login to view and export delay reports.</p>
      </div>
    );
  }

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-doodle text-4xl text-steel-900">Delay Reports</h1>
          <p className="mt-2 text-steel-600">Search, filter, analyze, and export comprehensive delay data</p>
        </motion.div>

        {/* Summary KPI Cards */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KPICard
              icon="📊"
              label="Total Records"
              value={total}
              color="blue"
              delay={0}
            />
            <KPICard
              icon="⏳"
              label="Today's Delays"
              value={items.filter((d) => {
                const date = new Date(d.delayFrom).toDateString();
                return date === new Date().toDateString();
              }).length}
              color="orange"
              delay={0.1}
            />
            <KPICard
              icon="📈"
              label="Average Duration"
              value={`${(items.reduce((sum, d) => sum + d.delayDuration, 0) / Math.max(items.length, 1)).toFixed(1)} min`}
              color="green"
              delay={0.2}
            />
            <KPICard
              icon="⚠️"
              label="Max Duration"
              value={`${Math.max(...items.map((d) => d.delayDuration), 0).toFixed(0)} min`}
              color="red"
              delay={0.3}
            />
          </div>
        </motion.div>

        {/* Filters */}
        <FilterPanel
          shopDesc={shopDesc}
          fromDate={fromDate}
          toDate={toDate}
          search={search}
          minDuration={minDuration}
          maxDuration={maxDuration}
          agencies={agencies}
          onShopChange={setShopDesc}
          onFromDateChange={setFromDate}
          onToDateChange={setToDate}
          onSearchChange={setSearch}
          onMinDurationChange={setMinDuration}
          onMaxDurationChange={setMaxDuration}
          onAgenciesChange={setAgencies}
          onSearch={handleSearch}
          onReset={handleReset}
          loading={loading}
        />

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setExportMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={exportMenuOpen}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(249,115,22,0.25)] transition hover:-translate-y-0.5 hover:shadow-orange-300 focus:outline-none focus:ring-2 focus:ring-orange-300"
            >
              <Download className="h-4 w-4" />
              Export
              <ChevronDown className={`h-4 w-4 transition-transform ${exportMenuOpen ? "rotate-180" : "rotate-0"}`} />
            </button>

            {exportMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute right-0 z-20 mt-3 w-50 overflow-hidden rounded-3xl border border-steel-200 bg-white shadow-[0_30px_90px_rgba(15,23,42,0.12)]"
              >
                <button
                  type="button"
                  onClick={() => handleExport("csv")}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm text-steel-700 transition hover:bg-steel-50"
                >
                  <FileText className="h-4 w-4 text-orange-500" />
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("excel")}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm text-steel-700 transition hover:bg-steel-50"
                >
                  <FileSpreadsheet className="h-4 w-4 text-sky-500" />
                  Export Excel
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("pdf")}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm text-steel-700 transition hover:bg-steel-50"
                >
                  <FileText className="h-4 w-4 text-emerald-500" />
                  Save as PDF
                </button>
                <button
                  type="button"
                  onClick={() => handleExport("print")}
                  className="flex w-full items-center gap-3 px-5 py-3 text-left text-sm text-steel-700 transition hover:bg-steel-50"
                >
                  <Printer className="h-4 w-4 text-steel-600" />
                  Print report
                </button>
              </motion.div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setPage(1);
              loadDelays();
              if (view === "charts") {
                loadCharts();
              }
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-steel-200 bg-white px-6 py-3 text-sm font-semibold text-steel-700 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-400 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-steel-200"
          >
            <RotateCw className="h-4 w-4" />
            Refresh
          </button>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="rounded-xl bg-red-50 px-6 py-4 text-sm text-red-700"
          >
            {error}
          </motion.div>
        )}

        {/* View Tabs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex gap-2 border-b-2 border-dashed border-steel-200"
        >
          <button
            type="button"
            onClick={() => {
              setView("table");
              setPage(1);
            }}
            className={`px-6 py-3 font-semibold transition ${
              view === "table"
                ? "border-b-2 border-orange-500 text-orange-600"
                : "text-steel-600 hover:text-steel-900"
            }`}
          >
            📋 Table View
          </button>
          <button
            type="button"
            onClick={() => {
              setView("charts");
              loadCharts();
            }}
            className={`px-6 py-3 font-semibold transition ${
              view === "charts"
                ? "border-b-2 border-orange-500 text-orange-600"
                : "text-steel-600 hover:text-steel-900"
            }`}
          >
            📈 Graphical View
          </button>
        </motion.div>

        {/* Content */}
        {view === "table" ? (
          <DelayTable
            items={items}
            loading={loading}
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        ) : (
          <ChartsView data={chartData} loading={chartsLoading} />
        )}
      </div>
    </div>
  );
}

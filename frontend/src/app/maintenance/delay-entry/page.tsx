"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { delayApi, equipmentApi } from "@/lib/api";
import type { DelayEntryFormData } from "@/lib/types";


const AGENCY_OPTIONS = ["Operations", "Mechanical", "Electrical", "Shutdown"];

const emptyForm: DelayEntryFormData = {
  shopCode: "",
  shopDesc: "",
  eqptCode: "",
  eqptName: "",
  subEqptCode: "",
  subEqptName: "",
  agency: "",
  delayFrom: "",
  delayUpto: "",
  delayDesc: "",
};

export default function DelayEntryPage() {
  const { user } = useAuth();
  const [form, setForm] = useState<DelayEntryFormData>(emptyForm);
  const [shops, setShops] = useState<Array<{ shopCode: string; shopDesc: string }>>([]);
  const [equipments, setEquipments] = useState<Array<{ eqptCode: string; eqptName: string }>>([]);
  const [subEquipments, setSubEquipments] = useState<Array<{ subEqptCode: string; subEqptName: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    equipmentApi.shops().then(setShops).catch(() => setShops([]));
  }, []);

  const updateField = (field: keyof DelayEntryFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleShopChange = async (value: string) => {
    const shop = shops.find((item) => item.shopCode === value);
    setForm((prev) => ({
      ...prev,
      shopCode: value,
      shopDesc: shop?.shopDesc || "",
      eqptCode: "",
      eqptName: "",
      subEqptCode: "",
      subEqptName: "",
    }));

    try {
      const equipmentList = await equipmentApi.byShop(value);
      setEquipments(equipmentList);
      setSubEquipments([]);
    } catch {
      setEquipments([]);
      setSubEquipments([]);
    }
  };

  const handleEquipmentChange = async (value: string) => {
    const equipment = equipments.find((item) => item.eqptCode === value);
    setForm((prev) => ({
      ...prev,
      eqptCode: value,
      eqptName: equipment?.eqptName || "",
      subEqptCode: "",
      subEqptName: "",
    }));

    try {
      const subEquipmentList = await equipmentApi.byEquipment(form.shopCode, value);
      setSubEquipments(subEquipmentList);
    } catch {
      setSubEquipments([]);
    }
  };

  const handleSubEquipmentChange = (value: string) => {
    const sub = subEquipments.find((item) => item.subEqptCode === value);
    setForm((prev) => ({
      ...prev,
      subEqptCode: value,
      subEqptName: sub?.subEqptName || "",
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await delayApi.create(form);
      setMessage("Delay record saved successfully.");
      setForm(emptyForm);
    } catch {
      setError("Unable to save delay. Please verify the fields and try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="paper-bg min-h-[70vh] px-4 py-16 text-center">
        <h1 className="font-doodle text-4xl text-steel-900">Authentication Required</h1>
        <p className="mt-3 text-steel-500">Please login to submit delay entries.</p>
      </div>
    );
  }

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-4xl rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
        <div className="mb-8 text-center">
          <h1 className="font-doodle text-4xl text-steel-900">Delay Entry</h1>
          <p className="mt-2 text-steel-500">Log equipment delays for analysis and reporting.</p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-steel-600">Shop</span>
              <select
                value={form.shopCode}
                onChange={(e) => handleShopChange(e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
              >
                <option value="">Select shop</option>
                {shops.map((shop) => (
                  <option key={shop.shopCode} value={shop.shopCode}>
                    {shop.shopDesc}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-steel-600">Equipment</span>
              <select
                value={form.eqptCode}
                onChange={(e) => handleEquipmentChange(e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
                disabled={!form.shopCode}
              >
                <option value="">Select equipment</option>
                {equipments.map((equipment) => (
                  <option key={equipment.eqptCode} value={equipment.eqptCode}>
                    {equipment.eqptName}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-steel-600">Sub equipment</span>
              <select
                value={form.subEqptCode}
                onChange={(e) => handleSubEquipmentChange(e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
                disabled={!form.eqptCode}
              >
                <option value="">Select sub-equipment</option>
                {subEquipments.map((sub) => (
                  <option key={sub.subEqptCode} value={sub.subEqptCode}>
                    {sub.subEqptName}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm text-steel-600">Agency</span>
              <select
                value={form.agency}
                onChange={(e) => updateField("agency", e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
              >
                <option value="">Select agency</option>
                {AGENCY_OPTIONS.map((agency) => (
                  <option key={agency} value={agency}>
                    {agency}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm text-steel-600">Delay From</span>
              <input
                type="datetime-local"
                value={form.delayFrom}
                onChange={(e) => updateField("delayFrom", e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
              />
            </label>

            <label className="block">
              <span className="text-sm text-steel-600">Delay Upto</span>
              <input
                type="datetime-local"
                value={form.delayUpto}
                onChange={(e) => updateField("delayUpto", e.target.value)}
                className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                required
              />
            </label>
          </div>

          <label className="block">
            <span className="text-sm text-steel-600">Delay Description</span>
            <textarea
              value={form.delayDesc}
              onChange={(e) => updateField("delayDesc", e.target.value)}
              rows={5}
              placeholder="Describe the cause of the delay"
              className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
              required
            />
          </label>

          {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-lg font-doodle text-white shadow-[0_18px_45px_rgba(249,115,22,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
          >
            {loading ? "Saving delay..." : "Save Delay"}
          </button>
        </form>
      </div>
    </div>
  );
}

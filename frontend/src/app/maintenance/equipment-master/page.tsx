"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { equipmentApi } from "@/lib/api";
import type { EquipmentMaster } from "@/lib/types";

const emptyForm = {
  shopCode: "",
  shopDesc: "",
  eqptCode: "",
  subEqptCode: "",
};

export default function EquipmentMasterPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<EquipmentMaster[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadEquipment = async () => {
    setLoading(true);
    try {
      const equipment = await equipmentApi.list();
      setItems(equipment);
    } catch {
      setError("Unable to load equipment data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEquipment();
  }, []);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await equipmentApi.create({
        shopCode: form.shopCode,
        shopDesc: form.shopDesc,
        eqptCode: form.eqptCode,
        eqptName: form.eqptCode,
        subEqptCode: form.subEqptCode,
        subEqptName: form.subEqptCode,
      });
      setMessage("Equipment master record added.");
      setForm(emptyForm);
      await loadEquipment();
    } catch {
      setError("Failed to add equipment. Ensure all fields are filled and codes are unique.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this equipment record?")) return;
    setLoading(true);
    setError("");

    try {
      await equipmentApi.remove(id);
      setMessage("Equipment record deleted.");
      await loadEquipment();
    } catch {
      setError("Unable to delete equipment at this time.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
          <h1 className="font-doodle text-4xl text-steel-900">Equipment Master</h1>
          <p className="mt-2 text-steel-500">Shop, equipment, and sub-equipment reference data for CDAS.</p>

          {user?.role !== "sys_admin" ? (
            <div className="mt-6 rounded-2xl bg-orange-50 p-4 text-sm text-orange-700">
              Only system administrators can add or remove equipment master records. You can still view the current equipment list below.
            </div>
          ) : (
            <form onSubmit={handleCreate} className="mt-8 grid gap-4 rounded-3xl border-2 border-dashed border-steel-100 bg-orange-50 p-6">
              <div className="grid gap-4 md:grid-cols-3">
                <label className="block">
                  <span className="text-sm text-steel-600">Shop Code</span>
                  <input
                    value={form.shopCode}
                    onChange={(e) => setForm((prev) => ({ ...prev, shopCode: e.target.value }))}
                    className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-sm text-steel-600">Shop Description</span>
                  <input
                    value={form.shopDesc}
                    onChange={(e) => setForm((prev) => ({ ...prev, shopDesc: e.target.value }))}
                    className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </label>
                <label className="block">
                  <span className="text-sm text-steel-600">Equipment Code</span>
                  <input
                    value={form.eqptCode}
                    onChange={(e) => setForm((prev) => ({ ...prev, eqptCode: e.target.value }))}
                    className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </label>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="text-sm text-steel-600">Sub Equipment Code</span>
                  <input
                    value={form.subEqptCode}
                    onChange={(e) => setForm((prev) => ({ ...prev, subEqptCode: e.target.value }))}
                    className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                    required
                  />
                </label>
              </div>

              {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
              {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="mt-1 inline-flex items-center justify-center rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3 text-lg font-doodle text-white shadow-[0_18px_45px_rgba(249,115,22,0.2)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-50"
              >
                {loading ? "Saving..." : "Add Equipment"}
              </button>
            </form>
          )}
        </div>

        <div className="rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
          <h2 className="font-doodle text-3xl text-steel-900">Equipment List</h2>
          <p className="mt-2 text-steel-500">Current equipment master records in the system.</p>

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-steel-200 text-left text-sm text-steel-600">
              <thead>
                <tr>
                  <th className="px-4 py-3">Shop Code</th>
                  <th className="px-4 py-3">Shop Description</th>
                  <th className="px-4 py-3">Equipment Code</th>
                  <th className="px-4 py-3">Sub Equipment Code</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100 bg-white">
                {items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-4 font-medium text-steel-900">{item.shopCode}</td>
                    <td className="px-4 py-4">{item.shopDesc}</td>
                    <td className="px-4 py-4">{item.eqptCode}</td>
                    <td className="px-4 py-4">{item.subEqptCode}</td>
                    <td className="px-4 py-4">
                      {user?.role === "sys_admin" ? (
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="rounded-full border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="text-sm text-steel-400">Read only</span>
                      )}
                    </td>
                  </tr>
                ))}
                {items.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-steel-500">
                      {loading ? "Loading equipment..." : "No equipment records found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

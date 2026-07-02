"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { userApi } from "@/lib/api";
import type { User, UserRole } from "@/lib/types";

const roles: UserRole[] = ["sys_admin", "dept_admin", "dept_user", "ppm_admin", "ppm_user"];

const emptyForm = {
  empNo: "",
  empName: "",
  dept: "",
  designation: "",
  role: "dept_user" as UserRole,
  active: true,
};

export default function UserManagementPage() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await userApi.list();
      setUsers(response);
    } catch {
      setError("Unable to load user list.");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await userApi.create(form);
      setMessage("User created successfully.");
      setForm(emptyForm);
      await loadUsers();
    } catch {
      setError("Failed to create user. Check required fields and try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (userId: string, currentActive: boolean) => {
    setLoading(true);
    setError("");

    try {
      await userApi.update(userId, { active: !currentActive });
      await loadUsers();
    } catch {
      setError("Unable to update user status.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="paper-bg min-h-[70vh] px-4 py-16 text-center">
        <h1 className="font-doodle text-4xl text-steel-900">Authentication Required</h1>
        <p className="mt-3 text-steel-500">Login as sys_admin to manage users.</p>
      </div>
    );
  }

  if (user.role !== "sys_admin") {
    return (
      <div className="paper-bg min-h-[70vh] px-4 py-16 text-center">
        <h1 className="font-doodle text-4xl text-steel-900">Access Denied</h1>
        <p className="mt-3 text-steel-500">User management is available to system administrators only.</p>
      </div>
    );
  }

  return (
    <div className="paper-bg min-h-screen px-4 py-12 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
          <h1 className="font-doodle text-4xl text-steel-900">User Management</h1>
          <p className="mt-2 text-steel-500">Create and manage CDAS users, roles, and account status.</p>

          <form onSubmit={handleCreate} className="mt-8 grid gap-4 rounded-3xl border-2 border-dashed border-steel-100 bg-orange-50 p-6">
            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="text-sm text-steel-600">Employee Number</span>
                <input
                  value={form.empNo}
                  onChange={(e) => setForm((prev) => ({ ...prev, empNo: e.target.value }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm text-steel-600">Name</span>
                <input
                  value={form.empName}
                  onChange={(e) => setForm((prev) => ({ ...prev, empName: e.target.value }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm text-steel-600">Department</span>
                <input
                  value={form.dept}
                  onChange={(e) => setForm((prev) => ({ ...prev, dept: e.target.value }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                  required
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <label className="block">
                <span className="text-sm text-steel-600">Designation</span>
                <input
                  value={form.designation}
                  onChange={(e) => setForm((prev) => ({ ...prev, designation: e.target.value }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                  required
                />
              </label>
              <label className="block">
                <span className="text-sm text-steel-600">Role</span>
                <select
                  value={form.role}
                  onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as UserRole }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                >
                  {roles.map((roleOption) => (
                    <option key={roleOption} value={roleOption}>
                      {roleOption}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="text-sm text-steel-600">Active</span>
                <select
                  value={String(form.active)}
                  onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.value === "true" }))}
                  className="mt-2 w-full rounded-xl border-2 border-dashed border-steel-300 bg-white px-4 py-3 focus:border-orange-400 focus:outline-none"
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>
            </div>

            {message && <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{message}</p>}
            {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-full bg-orange-500 px-6 py-3 text-lg font-doodle text-white hover:bg-orange-600 disabled:opacity-50"
            >
              {loading ? "Creating user..." : "Create User"}
            </button>
          </form>
        </div>

        <div className="rounded-3xl border-2 border-dashed border-steel-200 bg-white p-8 shadow-sm">
          <h2 className="font-doodle text-3xl text-steel-900">User Directory</h2>
          <p className="mt-2 text-steel-500">Manage active accounts and roles for CDAS users.</p>

          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full divide-y divide-steel-200 text-left text-sm text-steel-600">
              <thead>
                <tr>
                  <th className="px-4 py-3">Employee No.</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100 bg-white">
                {users.map((userRecord) => (
                  <tr key={userRecord.id}>
                    <td className="px-4 py-4 font-medium text-steel-900">{userRecord.empNo}</td>
                    <td className="px-4 py-4">{userRecord.empName}</td>
                    <td className="px-4 py-4">{userRecord.role}</td>
                    <td className="px-4 py-4">{userRecord.active ? "Active" : "Inactive"}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => toggleActive(userRecord.id, userRecord.active)}
                        className="rounded-full border border-steel-300 px-3 py-1 text-sm text-steel-700 hover:bg-steel-50"
                      >
                        {userRecord.active ? "Disable" : "Enable"}
                      </button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-steel-500">
                      {loading ? "Loading users..." : "No users found."}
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

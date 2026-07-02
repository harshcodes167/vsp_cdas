"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";

const DEMO_USERS = [
  { empNo: "1001", role: "dept_user", label: "Mechanical Engineer" },
  { empNo: "1002", role: "dept_admin", label: "Mechanical HOD" },
  { empNo: "1003", role: "ppm_user", label: "PPM User" },
  { empNo: "9999", role: "sys_admin", label: "System Administrator" },
];

const DEMO_ACCOUNT_NUMBERS = ["1001", "1002", "1003", "9999"];

export default function LoginPage() {
  const [empNo, setEmpNo] = useState("");
  const [password, setPassword] = useState("vsp123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const loggedInUser = await login(empNo, password);
      
      // Demo accounts skip password change and go directly to dashboard
      // Regular users with firstLogin flag go to change password
      const isDemoAccount = DEMO_ACCOUNT_NUMBERS.includes(empNo);
      
      if (!isDemoAccount && loggedInUser.isFirstLogin) {
        router.push("/maintenance/change-password");
      } else {
        router.push("/maintenance");
      }
    } catch {
      setError("Invalid credentials. Use demo employee numbers below.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 paper-bg">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md rounded-3xl border-2 border-dashed border-orange-300 bg-white p-8 shadow-lg"
      >
        <div className="mb-8 text-center">
          <span className="text-5xl">🏭</span>
          <h1 className="mt-2 font-doodle text-3xl text-steel-900">CDAS Login</h1>
          <p className="text-sm text-steel-500">Centralized Delay Analysis System</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="text"
            placeholder="Employee Number"
            value={empNo}
            onChange={(e) => setEmpNo(e.target.value)}
            className="w-full rounded-lg border-2 border-dashed border-steel-300 px-4 py-2 focus:border-orange-400 focus:outline-none"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border-2 border-dashed border-steel-300 px-4 py-2 focus:border-orange-400 focus:outline-none"
            required
          />
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-orange-500 py-2.5 font-doodle text-lg text-white hover:bg-orange-600 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="mt-8">
          <p className="mb-3 text-center font-doodle text-sm text-steel-500">Demo Employee Numbers (password: vsp123)</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_USERS.map((u) => (
              <button
                key={u.empNo}
                type="button"
                onClick={() => setEmpNo(u.empNo)}
                className="rounded-lg border border-steel-200 px-2 py-2 text-left text-xs hover:border-orange-300 hover:bg-orange-50"
              >
                <span className="font-semibold text-steel-700">{u.role}</span>
                <br />
                <span className="text-steel-400">{u.label}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

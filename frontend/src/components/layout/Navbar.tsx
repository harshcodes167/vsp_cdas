"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";

const links = [
  { href: "/", label: "Home" },
  { href: "/story-time", label: "Story Time" },
  { href: "/maintenance", label: "Maintenance" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className="sticky top-0 z-50 border-b-2 border-dashed border-orange-300 bg-white/90 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🏭</span>
          <span className="font-doodle text-xl font-bold text-steel-900 md:text-2xl">
            VSP Portal
          </span>
        </Link>

        <div className="flex items-center gap-1 md:gap-4">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative rounded-full px-3 py-1.5 font-doodle text-sm transition-colors md:px-4 md:text-base ${
                pathname === link.href
                  ? "text-orange-600"
                  : "text-steel-600 hover:text-orange-500"
              }`}
            >
              {link.label}
              {pathname === link.href && (
                <motion.div
                  layoutId="nav-underline"
                  className="absolute inset-0 -z-10 rounded-full bg-orange-100"
                />
              )}
            </Link>
          ))}

          {user ? (
            <div className="ml-2 flex items-center gap-2">
              <span className="hidden text-sm text-steel-500 md:inline">
                {user.empName} ({user.role})
              </span>
              <button
                onClick={logout}
                className="rounded-full border-2 border-steel-300 px-3 py-1 font-doodle text-sm hover:bg-steel-100"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="ml-2 rounded-full bg-orange-500 px-4 py-1.5 font-doodle text-sm text-white hover:bg-orange-600"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </motion.nav>
  );
}

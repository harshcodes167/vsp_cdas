"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function MaintenanceLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) return;

    if (user.isFirstLogin && pathname !== "/maintenance/change-password") {
      router.push("/maintenance/change-password");
    }

    if (!user.isFirstLogin && pathname === "/maintenance/change-password") {
      router.push("/maintenance");
    }
  }, [loading, user, pathname, router]);

  return <>{children}</>;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/auth";
import Sidebar from "@/components/layout/sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

    const handleLogout = () => {
    auth.logout();
    router.push("/login");
    };
  useEffect(() => {
  const user = auth.getUser();

  if (!user) {
    router.push("/login");
  }
}, [router]);

  return (
    <div className="flex min-h-screen">
    <Sidebar />

    <main className="flex-1 bg-gray-100 p-6">
        {children}
    </main>
    </div>
  );
}
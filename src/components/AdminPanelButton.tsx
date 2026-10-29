"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserCog } from "lucide-react";

export default function AdminPanelButton() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/admin/check")
      .then((r) => r.json())
      .then((data) => setIsAdmin(data.isAdmin))
      .catch(() => {});
  }, []);

  if (!isAdmin) return null;

  return (
    <Link href="/admin">
      <button className="flex items-center justify-center gap-2 rounded-xl bg-white p-4 text-lg text-black shadow-md transition hover:bg-slate-100">
        <span className="hidden md:block">Go to admin panel</span>
        <UserCog className="block md:hidden" />
      </button>
    </Link>
  );
}

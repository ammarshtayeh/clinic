"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronsUpDown } from "lucide-react";
import { useLocale } from "@/lib/i18n/locale";
import { ACTIVE_ORG_STORAGE_KEY } from "@/lib/mock/config";
import { useClinic } from "@/lib/hooks/use-clinic";
import clsx from "clsx";

interface MembershipOpt {
  id: string;
  organization_id: string;
  organization_name: string;
  specialty: string | null;
  role: string;
  home_href: string;
}

export function WorkspaceSwitcher() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const router = useRouter();
  const { refresh } = useClinic();
  const [open, setOpen] = useState(false);
  const [memberships, setMemberships] = useState<MembershipOpt[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/v1/auth/me");
        if (!res.ok) return;
        const json = await res.json();
        const data = json.data ?? json;
        if (cancelled) return;
        const list = (data.memberships ?? []) as MembershipOpt[];
        setMemberships(list);
        setActiveId(data.active_membership_id ?? list[0]?.id ?? null);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (memberships.length <= 1) return null;

  const active = memberships.find((m) => m.id === activeId) ?? memberships[0];

  const switchTo = async (m: MembershipOpt) => {
    if (m.id === activeId) {
      setOpen(false);
      return;
    }
    setBusy(true);
    try {
      localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, m.organization_id);
      await fetch("/api/v1/auth/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ membership_id: m.id, organization_id: m.organization_id }),
      });
      setActiveId(m.id);
      setOpen(false);
      await refresh();
      router.push(m.home_href);
      router.refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        disabled={busy}
        onClick={() => setOpen((v) => !v)}
        className="hidden max-w-[220px] items-center gap-2 rounded-xl border border-[color:var(--line)] bg-[var(--bg)] px-3 py-2 text-start transition hover:border-[#00C2CB]/50 lg:flex"
        title={ar ? "تبديل مساحة العمل" : "Switch workspace"}
      >
        <Building2 size={16} className="shrink-0 text-[#0A7A84]" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-xs font-bold text-heading">{active?.organization_name}</span>
          <span className="block truncate text-[10px] font-semibold text-muted-brand">
            {active?.role}
            {active?.specialty ? ` · ${active.specialty}` : ""}
          </span>
        </span>
        <ChevronsUpDown size={14} className="shrink-0 text-muted-brand" />
      </button>
      {open && (
        <>
          <button type="button" className="fixed inset-0 z-40 cursor-default" aria-label="close" onClick={() => setOpen(false)} />
          <ul className="absolute end-0 top-full z-50 mt-2 min-w-[240px] overflow-hidden rounded-2xl border-2 border-[color:var(--line)] bg-white py-1 shadow-xl dark:bg-slate-900">
            {memberships.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => switchTo(m)}
                  className={clsx(
                    "flex w-full flex-col px-4 py-2.5 text-start text-sm transition hover:bg-cyan-50 dark:hover:bg-cyan-950/40",
                    m.id === activeId && "bg-cyan-50/80 dark:bg-cyan-950/30",
                  )}
                >
                  <span className="font-bold text-heading">{m.organization_name}</span>
                  <span className="text-[11px] font-semibold text-muted-brand">
                    {m.role}
                    {m.specialty ? ` · ${m.specialty}` : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

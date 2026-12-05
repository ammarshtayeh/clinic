"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2 } from "lucide-react";
import { Card, PageHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale } from "@/lib/i18n/locale";
import { ACTIVE_ORG_STORAGE_KEY } from "@/lib/mock/config";
import { useClinic } from "@/lib/hooks/use-clinic";

interface MembershipOpt {
  id: string;
  organization_id: string;
  organization_name: string;
  specialty: string | null;
  role: string;
  home_href: string;
}

export default function SelectWorkspacePage() {
  const { locale } = useLocale();
  const ar = locale === "ar";
  const router = useRouter();
  const { refresh } = useClinic();
  const [memberships, setMemberships] = useState<MembershipOpt[]>([]);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/v1/auth/me");
      if (!res.ok) {
        router.replace("/login");
        return;
      }
      const json = await res.json();
      const data = json.data ?? json;
      const list = (data.memberships ?? []) as MembershipOpt[];
      if (list.length <= 1) {
        router.replace(list[0]?.home_href ?? "/welcome");
        return;
      }
      if (!data.needs_workspace_pick && data.organization_id) {
        // Already picked — still allow manual re-pick
      }
      setMemberships(list);
    })();
  }, [router]);

  const pick = async (m: MembershipOpt) => {
    setBusy(m.id);
    try {
      localStorage.setItem(ACTIVE_ORG_STORAGE_KEY, m.organization_id);
      await fetch("/api/v1/auth/workspace", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ membership_id: m.id, organization_id: m.organization_id }),
      });
      await refresh();
      router.replace(m.home_href);
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6 py-8">
      <PageHeader
        title={ar ? "اختر مساحة العمل" : "Choose workspace"}
        description={
          ar
            ? "لديك عضوية في أكثر من منشأة — اختر أين تريد العمل الآن."
            : "You belong to more than one facility — pick where to work now."
        }
      />
      <Card>
        <ul className="space-y-2">
          {memberships.map((m) => (
            <li key={m.id}>
              <Button
                type="button"
                variant="ghost"
                className="flex h-auto w-full items-start justify-start gap-3 rounded-2xl border px-4 py-3 text-start"
                disabled={busy === m.id}
                onClick={() => pick(m)}
              >
                <Building2 className="mt-0.5 shrink-0 text-[#0A7A84]" size={20} />
                <span>
                  <span className="block font-bold text-heading">{m.organization_name}</span>
                  <span className="block text-xs font-semibold text-muted-brand">
                    {m.role}
                    {m.specialty ? ` · ${m.specialty}` : ""}
                  </span>
                </span>
              </Button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useClinic } from "@/lib/hooks/use-clinic";
import { useLocale } from "@/lib/i18n/locale";
import { PageHeader, Card, EmptyState } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface Notif {
  id: string;
  title: string;
  body: string;
  type: string;
  read: boolean;
  created_at: string;
}

export default function NotificationsPage() {
  const { clinic, user } = useClinic();
  const { t } = useLocale();
  const supabase = createClient();
  const [items, setItems] = useState<Notif[]>([]);

  const load = async () => {
    if (!clinic) return;
    let q = supabase.from("notifications").select("*").eq("clinic_id", clinic.id).order("created_at", { ascending: false });
    if (user?.id) q = q.eq("user_id", user.id);
    const { data } = await q;
    setItems((data ?? []) as Notif[]);
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [clinic?.id, user?.id]);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    await load();
  };

  return (
    <div>
      <PageHeader title={t.notifications} />
      {items.length === 0 ? (
        <EmptyState title={t.noNotifications} icon={<Bell size={40} />} />
      ) : (
        <Card className="!p-0 overflow-hidden">
          <ul>
            {items.map((n) => (
              <li key={n.id} className={`flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800 ${n.read ? "opacity-60" : "bg-cyan-50/40 dark:bg-cyan-950/20"}`}>
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-100">{n.title}</p>
                  <p className="text-sm text-slate-500">{n.body}</p>
                  <p className="mt-1 text-[10px] text-slate-400" dir="ltr">{n.created_at.slice(0, 16).replace("T", " ")}</p>
                </div>
                {!n.read && (
                  <Button size="sm" variant="ghost" onClick={() => markRead(n.id)}>{t.confirm}</Button>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}

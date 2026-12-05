"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/status-badge";
import { TableSkeleton } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AdminCard, PlanPill } from "@/components/layout/admin-ui";
import { ProgressBar } from "@/components/ui/charts";
import { toast } from "@/lib/toast-store";
import { useClinics } from "@/lib/admin/use-clinics";
import { STATUS_STYLES, fmtMoney, fmtDate, daysUntil } from "@/lib/admin/metrics";
import { uid } from "@/lib/mock/seed";
import { createClient, isUsingMockData } from "@/lib/supabase/client";
import { PLANS, subscriptionStatusLabel, SEAT_PRICE } from "@/lib/types/database";
import type { Clinic, PlanTier, SpecialtyCode, SubscriptionStatus } from "@/lib/types/database";
import { SPECIALTY_LIST, getSpecialty } from "@/lib/specialties/registry";
import {
  Search, Plus, Power, PowerOff, X, MapPin, Phone, Mail, Users, CalendarCheck,
  UserCog, CreditCard, Building2, Minus, KeyRound, Copy, Check, Stethoscope, ShieldAlert,
} from "lucide-react";
import { startImpersonation } from "@/lib/admin/impersonation";
import { useLocale } from "@/lib/i18n/locale";

type StatusFilter = "all" | SubscriptionStatus;

export default function AdminClinicsPage() {
  const { t, locale } = useLocale();
  const { clinics, loading, reload, update } = useClinics();

  const STATUS_FILTERS: { key: StatusFilter; label: string }[] = [
    { key: "all", label: t.admin.all },
    { key: "active", label: t.admin.active },
    { key: "trialing", label: t.admin.trialing },
    { key: "past_due", label: t.admin.pastDue },
    { key: "suspended", label: t.admin.suspended },
  ];
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [planFilter, setPlanFilter] = useState<PlanTier | "all">("all");
  const [specialtyFilter, setSpecialtyFilter] = useState<SpecialtyCode | "all">("all");
  const [selected, setSelected] = useState<Clinic | null>(null);
  const [adding, setAdding] = useState(false);

  const filtered = useMemo(() => {
    return clinics.filter((c) => {
      if (status !== "all" && c.subscription_status !== status) return false;
      if (planFilter !== "all" && c.plan !== planFilter) return false;
      if (specialtyFilter !== "all" && (c.specialty ?? "dental") !== specialtyFilter) return false;
      if (q) {
        const t = q.toLowerCase();
        const spec = getSpecialty(c.specialty).label_ar;
        return [c.name, c.city, c.owner_name, c.email, spec].some((v) => (v ?? "").toLowerCase().includes(t));
      }
      return true;
    });
  }, [clinics, q, status, planFilter, specialtyFilter]);

  const toggleActive = async (c: Clinic) => {
    const suspend = c.subscription_status !== "suspended";
    await update(c.id, {
      subscription_status: suspend ? "suspended" : "active",
      is_active: !suspend,
    });
    toast.success(suspend ? t.admin.clinicSuspended : t.admin.clinicActivated);
    if (selected?.id === c.id) setSelected({ ...c, subscription_status: suspend ? "suspended" : "active", is_active: !suspend });
  };

  const changePlan = async (c: Clinic, plan: PlanTier) => {
    const seats_total = Math.max(PLANS[plan].seats, c.seats_used);
    await update(c.id, { plan, monthly_fee: PLANS[plan].price, seats_total });
    toast.success(`تم تغيير الباقة إلى ${PLANS[plan].label}`);
    setSelected({ ...c, plan, monthly_fee: PLANS[plan].price, seats_total });
  };

  const changeSpecialty = async (c: Clinic, specialty: SpecialtyCode) => {
    await update(c.id, { specialty });
    toast.success(`تم تعيين التخصص: ${getSpecialty(specialty).label_ar}`);
    setSelected({ ...c, specialty });
  };

  const setSeats = async (c: Clinic, next: number) => {
    const seats_total = Math.max(c.seats_used, next);
    await update(c.id, { seats_total });
    setSelected({ ...c, seats_total });
    if (next > c.seats_total) toast.success(`تم بيع ${next - c.seats_total} مقعد لـ ${c.name}`);
  };

  return (
    <div>
      <PageHeader
        title={t.admin.clinicsTitle}
        description={t.admin.clinicsDesc}
        badge={<Badge variant="gold">{clinics.length} {t.admin.clinicUnit}</Badge>}
        action={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                const rows = [
                  ["name", "city", "owner", "email", "plan", "status", "specialty", "monthly_fee"],
                  ...filtered.map((c) => [
                    c.name, c.city ?? "", c.owner_name ?? "", c.email ?? "", c.plan,
                    c.subscription_status, c.specialty ?? "dental", String(c.monthly_fee),
                  ]),
                ];
                const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
                const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = "nexclin-clinics.csv";
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              {locale === "ar" ? "تصدير CSV" : "Export CSV"}
            </Button>
            <Button variant="gold" onClick={() => setAdding(true)}><Plus size={16} /> {t.admin.newClinicDoctor}</Button>
          </div>
        }
        dark
      />

      <AdminCard className="mb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t.admin.search}
              className="w-full rounded-2xl border-white/10 bg-white/5 py-2.5 pr-10 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatus(f.key)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                  status === f.key ? "bg-amber-500 text-slate-900" : "bg-white/5 text-slate-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
            <select
              value={specialtyFilter}
              onChange={(e) => setSpecialtyFilter(e.target.value as SpecialtyCode | "all")}
              className="rounded-full border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-300"
            >
              <option value="all">{t.admin.allSpecialties}</option>
              {SPECIALTY_LIST.map((s) => (
                <option key={s.id} value={s.id}>{locale === "en" ? s.label_en : s.label_ar}</option>
              ))}
            </select>
            <select
              value={planFilter}
              onChange={(e) => setPlanFilter(e.target.value as PlanTier | "all")}
              className="rounded-full border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-300"
            >
              <option value="all">{t.admin.allPlans}</option>
              {(Object.keys(PLANS) as PlanTier[]).map((p) => (
                <option key={p} value={p}>{PLANS[p].label}</option>
              ))}
            </select>
          </div>
        </div>
      </AdminCard>

      <AdminCard title={`${t.admin.results} (${filtered.length})`} icon={Building2}>
        {loading ? <TableSkeleton /> : filtered.length === 0 ? (
          <p className="py-12 text-center text-slate-500">{t.admin.noMatchingClinics}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 text-start text-xs text-slate-500">
                  <th className="px-3 py-2 font-semibold">{t.admin.clinicCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.specialty}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.owner}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.planCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.seatsCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.patients}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.statusCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.revenueCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.joinedCol}</th>
                  <th className="px-3 py-2 font-semibold">{t.admin.actionCol}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c) => (
                  <tr
                    key={c.id}
                    onClick={() => setSelected(c)}
                    className="cursor-pointer border-b border-white/5 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-xs font-black text-amber-400">
                          {c.name.replace(/^عيادة |^مركز /, "").charAt(0)}
                        </span>
                        <div>
                          <p className="font-bold text-white">{c.name}</p>
                          <p className="text-xs text-slate-500">{c.city}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <PlanPill label={getSpecialty(c.specialty).short_ar} color={getSpecialty(c.specialty).theme.accent} />
                    </td>
                    <td className="px-3 py-3 text-slate-400">{c.owner_name ?? "—"}</td>
                    <td className="px-3 py-3"><PlanPill label={PLANS[c.plan].label} color={PLANS[c.plan].color} /></td>
                    <td className="px-3 py-3">
                      <span className="inline-flex items-center gap-1.5 text-slate-300">
                        <Users size={13} className="text-amber-400/60" />
                        <span className="font-bold text-white">{c.seats_used}</span>
                        <span className="text-slate-600">/ {c.seats_total}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3 text-slate-400">{c.patients_count}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLES[c.subscription_status]}`}>
                        {subscriptionStatusLabel(c.subscription_status, locale)}
                      </span>
                    </td>
                    <td className="px-3 py-3 font-bold text-emerald-400">{fmtMoney(c.monthly_fee)}</td>
                    <td className="px-3 py-3 text-xs text-slate-500">{fmtDate(c.created_at)}</td>
                    <td className="px-3 py-3" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant={c.subscription_status === "suspended" ? "primary" : "danger"}
                        onClick={() => toggleActive(c)}
                      >
                        {c.subscription_status === "suspended" ? <><Power size={13} /> {t.admin.activate}</> : <><PowerOff size={13} /> {t.admin.suspend}</>}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {selected && (
        <ClinicDrawer
          clinic={selected}
          onClose={() => setSelected(null)}
          onToggle={() => toggleActive(selected)}
          onChangePlan={(p) => changePlan(selected, p)}
          onChangeSpecialty={(s) => changeSpecialty(selected, s)}
          onSetSeats={(n) => setSeats(selected, n)}
        />
      )}

      {adding && <AddClinicModal onClose={() => setAdding(false)} onCreated={reload} />}
    </div>
  );
}

function ClinicDrawer({
  clinic, onClose, onToggle, onChangePlan, onChangeSpecialty, onSetSeats,
}: {
  clinic: Clinic;
  onClose: () => void;
  onToggle: () => void;
  onChangePlan: (p: PlanTier) => void;
  onChangeSpecialty: (s: SpecialtyCode) => void;
  onSetSeats: (n: number) => void;
}) {
  const { t, locale } = useLocale();
  const trialDays = daysUntil(clinic.trial_ends_at);
  const seatsFree = clinic.seats_total - clinic.seats_used;
  const spec = getSpecialty(clinic.specialty);
  return (
    <div className="fixed inset-0 z-[80] flex">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <aside className="relative ml-auto flex h-full w-full max-w-md flex-col overflow-y-auto border-r border-amber-500/10 bg-[#0d1117] p-6 shadow-2xl">
        <button onClick={onClose} className="absolute left-5 top-5 text-slate-500 hover:text-white"><X size={22} /></button>

        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-xl font-black text-slate-900">
            {clinic.name.replace(/^عيادة |^مركز /, "").charAt(0)}
          </span>
          <div>
            <h3 className="text-lg font-black text-white">{clinic.name}</h3>
            <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold ${STATUS_STYLES[clinic.subscription_status]}`}>
              {subscriptionStatusLabel(clinic.subscription_status, locale)}
            </span>
          </div>
        </div>

        <div className="mb-5 space-y-2 rounded-2xl border border-white/5 bg-white/[0.02] p-4 text-sm">
          <Row icon={UserCog} label={t.admin.owner} value={clinic.owner_name ?? "—"} />
          <Row icon={MapPin} label={t.admin.city} value={clinic.city ?? "—"} />
          <Row icon={Phone} label={t.admin.phone} value={clinic.phone ?? "—"} ltr />
          <Row icon={Mail} label={t.admin.email} value={clinic.email ?? "—"} ltr />
        </div>

        <button
          type="button"
          className="mb-5 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-bold text-rose-300 transition hover:bg-rose-500/20"
          onClick={() => {
            if (!confirm(`بدء تمثيل عيادة «${clinic.name}»؟`)) return;
            startImpersonation({
              clinicId: clinic.id,
              clinicName: clinic.name,
              startedAt: new Date().toISOString(),
              adminEmail: "admin",
            });
            toast.success(t.admin.impersonateOk);
            window.open("/dashboard", "_blank");
          }}
        >
          <ShieldAlert size={16} /> {t.admin.impersonateSupport}
        </button>

        <div className="mb-5 grid grid-cols-3 gap-3">
          <Metric icon={Users} label={t.admin.patients} value={clinic.patients_count} />
          <Metric icon={UserCog} label={t.admin.staff} value={clinic.staff_count} />
          <Metric icon={CalendarCheck} label={t.admin.apptsMonth} value={clinic.appointments_30d} />
        </div>

        <div className="mb-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white"><Stethoscope size={16} className="text-amber-400" /> {t.admin.specialty}</span>
            <PlanPill label={spec.label_ar} color={spec.theme.accent} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SPECIALTY_LIST.map((s) => (
              <button
                key={s.id}
                onClick={() => onChangeSpecialty(s.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  (clinic.specialty ?? "dental") === s.id
                    ? "border-transparent text-white"
                    : "border-white/10 text-slate-300 hover:bg-white/5"
                }`}
                style={(clinic.specialty ?? "dental") === s.id ? { background: s.theme.accent } : undefined}
              >
                {s.short_ar}
              </button>
            ))}
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white"><CreditCard size={16} className="text-amber-400" /> الباقة والفوترة</span>
            <span className="font-black text-emerald-400">{fmtMoney(clinic.monthly_fee)}<span className="text-xs text-slate-500">/شهر</span></span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PLANS) as PlanTier[]).map((p) => (
              <button
                key={p}
                onClick={() => onChangePlan(p)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  clinic.plan === p
                    ? "border-transparent text-slate-900"
                    : "border-white/10 text-slate-300 hover:bg-white/5"
                }`}
                style={clinic.plan === p ? { background: PLANS[p].color } : undefined}
              >
                {PLANS[p].label} · {PLANS[p].price}₪
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-1 border-t border-white/5 pt-3 text-xs text-slate-500">
            {clinic.subscription_status === "trialing" && trialDays !== null && (
              <p>تنتهي التجربة خلال <span className="font-bold text-cyan-400">{trialDays} يوم</span></p>
            )}
            <p>الفوترة القادمة: <span className="text-slate-300">{fmtDate(clinic.next_billing_date)}</span></p>
            <p>آخر نشاط: <span className="text-slate-300">{fmtDate(clinic.last_active_at)}</span></p>
          </div>
        </div>

        <div className="mb-5 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white"><Users size={16} className="text-amber-400" /> حسابات المستخدمين (المقاعد)</span>
            <span className="text-xs text-slate-400"><span className="font-black text-white">{clinic.seats_used}</span> مستخدم من {clinic.seats_total}</span>
          </div>
          <ProgressBar value={clinic.seats_used} max={clinic.seats_total || 1} color="#f59e0b" dark />
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs text-slate-500">{seatsFree} مقعد متاح للعيادة</p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onSetSeats(clinic.seats_total - 1)}
                disabled={clinic.seats_total <= clinic.seats_used}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 text-slate-300 transition hover:bg-white/5 disabled:opacity-30"
              >
                <Minus size={15} />
              </button>
              <span className="w-8 text-center font-black text-white">{clinic.seats_total}</span>
              <button
                onClick={() => onSetSeats(clinic.seats_total + 1)}
                className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-500 text-slate-900 transition hover:bg-amber-400"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>
          <button
            onClick={() => onSetSeats(clinic.seats_total + 5)}
            className="mt-3 w-full rounded-xl border border-amber-500/20 bg-amber-500/10 py-2 text-xs font-bold text-amber-400 transition hover:bg-amber-500/20"
          >
            بيع 5 مقاعد إضافية (+{fmtMoney(5 * SEAT_PRICE)}/شهر)
          </button>
        </div>

        <div className="mt-auto flex gap-3 pt-4">
          <Button
            variant={clinic.subscription_status === "suspended" ? "primary" : "danger"}
            onClick={onToggle}
            className="flex-1"
          >
            {clinic.subscription_status === "suspended" ? "تفعيل الاشتراك" : "إيقاف الاشتراك"}
          </Button>
        </div>
      </aside>
    </div>
  );
}

function Row({ icon: Icon, label, value, ltr }: { icon: typeof MapPin; label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="flex items-center gap-2 text-slate-500"><Icon size={14} /> {label}</span>
      <span className="font-semibold text-slate-200" dir={ltr ? "ltr" : undefined}>{value}</span>
    </div>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-3 text-center">
      <Icon size={16} className="mx-auto mb-1 text-amber-400/70" />
      <p className="text-lg font-black text-white">{value}</p>
      <p className="text-[10px] text-slate-500">{label}</p>
    </div>
  );
}

function genPassword() {
  return "Asn" + Math.random().toString(36).slice(2, 8) + Math.floor(10 + Math.random() * 89);
}

function AddClinicModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const { t, locale } = useLocale();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [owner, setOwner] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState(genPassword());
  const [plan, setPlan] = useState<PlanTier>("basic");
  const [specialty, setSpecialty] = useState<SpecialtyCode>("dental");
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<{ email: string; password: string; specialty: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const submit = async () => {
    if (!name.trim()) { toast.error(t.admin.enterClinicName); return; }
    if (!email.trim()) { toast.error(t.admin.enterEmail); return; }
    if (!password.trim()) { toast.error(t.admin.enterPassword); return; }
    setSaving(true);

    const ownerEmail = email.trim().toLowerCase();
    const spec = getSpecialty(specialty);

    // Real Supabase: provision auth user + clinic via service role API
    if (!isUsingMockData()) {
      const res = await fetch("/api/admin/provision", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(), city: city.trim(), ownerName: owner.trim(),
          email: ownerEmail, password: password.trim(), plan, specialty,
        }),
      });
      const json = await res.json();
      setSaving(false);
      if (!res.ok) {
        toast.error(json.error ?? t.admin.createFail);
        return;
      }
      toast.success(`تم إنشاء عيادة ${spec.short_ar} وحساب الدكتور`);
      setCreated({ email: ownerEmail, password: password.trim(), specialty: json.specialty ?? spec.label_ar });
      onCreated();
      return;
    }

    // Mock mode: local seed DB
    const supabase = createClient();
    const clinicId = uid("clinic");
    const ownerUserId = uid("user");
    const status: SubscriptionStatus = plan === "trial" ? "trialing" : "active";

    await supabase.from("clinics").insert({
      id: clinicId, name: name.trim(), city: city.trim() || null, owner_name: owner.trim() || null,
      email: ownerEmail, phone: null, address: city.trim() || null,
      owner_id: ownerUserId, is_active: true, logo_url: null,
      plan, specialty, subscription_status: status, monthly_fee: PLANS[plan].price,
      next_billing_date: status === "active" ? new Date(Date.now() + 30 * 864e5).toISOString() : null,
      trial_ends_at: status === "trialing" ? new Date(Date.now() + 14 * 864e5).toISOString() : null,
      patients_count: 0, staff_count: 1, appointments_30d: 0, last_active_at: new Date().toISOString(),
      seats_total: PLANS[plan].seats, seats_used: 1,
    });
    await supabase.from("profiles").insert({
      id: ownerUserId, full_name: owner.trim() || "مالك العيادة", phone: null, avatar_url: null,
      is_super_admin: false, created_at: new Date().toISOString(),
    });
    await supabase.from("clinic_members").insert({
      id: uid("member"), clinic_id: clinicId, user_id: ownerUserId, role: "owner", is_active: true,
    });
    await supabase.from("credentials").insert({ email: ownerEmail, password: password.trim(), userId: ownerUserId });

    for (const p of spec.procedures) {
      await supabase.from("procedures").insert({
        id: uid("proc"), clinic_id: clinicId, name_ar: p.name_ar, name_en: p.name_en,
        price: p.price, duration_minutes: p.duration_minutes, is_active: true,
      });
    }

    toast.success(`تم إنشاء عيادة ${spec.short_ar} وحساب الدكتور`);
    setSaving(false);
    setCreated({ email: ownerEmail, password: password.trim(), specialty: spec.label_ar });
    onCreated();
  };

  const copyCreds = () => {
    if (!created) return;
    navigator.clipboard?.writeText(`بوابة العيادة: ${window.location.origin}/login\nالبريد: ${created.email}\nكلمة المرور: ${created.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-3xl border border-amber-500/10 bg-[#0d1117] p-6 shadow-2xl">
        <button onClick={onClose} className="absolute left-5 top-5 text-slate-500 hover:text-white"><X size={20} /></button>

        {created ? (
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400"><Check size={24} /></div>
            <h3 className="text-lg font-black text-white">تم تفعيل الحساب</h3>
            <p className="mt-1 text-sm text-slate-400">سلّم بيانات الدخول التالية للدكتور:</p>
            <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm">
              <div className="flex items-center justify-between"><span className="text-slate-500">التخصص</span><span className="font-bold text-amber-300">{created.specialty}</span></div>
              <div className="flex items-center justify-between"><span className="text-slate-500">الرابط</span><span className="text-slate-200" dir="ltr">/login</span></div>
              <div className="flex items-center justify-between"><span className="text-slate-500">البريد</span><span className="font-bold text-white" dir="ltr">{created.email}</span></div>
              <div className="flex items-center justify-between"><span className="text-slate-500">كلمة المرور</span><span className="font-bold text-amber-400" dir="ltr">{created.password}</span></div>
            </div>
            <button onClick={copyCreds} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 py-2.5 text-sm font-bold text-slate-200 transition hover:bg-white/5">
              {copied ? <><Check size={16} /> تم النسخ</> : <><Copy size={16} /> نسخ بيانات الدخول</>}
            </button>
            <Button variant="gold" onClick={onClose} className="mt-3 w-full">تم</Button>
          </div>
        ) : (
          <>
            <h3 className="mb-1 text-lg font-black text-white">{t.admin.newDoctorClinic}</h3>
            <p className="mb-5 text-xs text-slate-500">{t.admin.newDoctorClinicHint}</p>
            <div className="space-y-3">
              <Field label={t.admin.specialty}>
                <select value={specialty} onChange={(e) => setSpecialty(e.target.value as SpecialtyCode)} className="admin-input">
                  {SPECIALTY_LIST.map((s) => (
                    <option key={s.id} value={s.id}>{locale === "en" ? s.label_en : s.label_ar}</option>
                  ))}
                </select>
              </Field>
              <Field label={t.admin.clinicName}><input value={name} onChange={(e) => setName(e.target.value)} className="admin-input" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t.admin.city}><input value={city} onChange={(e) => setCity(e.target.value)} className="admin-input" /></Field>
                <Field label={t.admin.doctorName}><input value={owner} onChange={(e) => setOwner(e.target.value)} className="admin-input" /></Field>
              </div>
              <Field label={t.admin.ownerEmail}><input value={email} onChange={(e) => setEmail(e.target.value)} className="admin-input" dir="ltr" placeholder="doctor@clinic.com" /></Field>
              <Field label={t.admin.password}>
                <div className="flex gap-2">
                  <input value={password} onChange={(e) => setPassword(e.target.value)} className="admin-input flex-1" dir="ltr" />
                  <button type="button" onClick={() => setPassword(genPassword())} className="flex items-center gap-1 rounded-2xl border border-white/10 px-3 text-xs font-bold text-amber-400 hover:bg-white/5"><KeyRound size={14} /> {t.admin.generate}</button>
                </div>
              </Field>
              <Field label={t.admin.plan}>
                <select value={plan} onChange={(e) => setPlan(e.target.value as PlanTier)} className="admin-input">
                  {(Object.keys(PLANS) as PlanTier[]).map((p) => (
                    <option key={p} value={p}>{PLANS[p].label} — {PLANS[p].price}₪/شهر · {PLANS[p].seats} مقاعد</option>
                  ))}
                </select>
              </Field>
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="ghost" onClick={onClose} className="flex-1">{t.cancel}</Button>
              <Button variant="gold" onClick={submit} loading={saving} className="flex-1">{t.admin.create}</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-slate-400">{label}</span>
      {children}
    </label>
  );
}

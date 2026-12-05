import clsx from "clsx";

export function Card({ children, className, title, action, dark }: {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className={clsx(dark ? "premium-card-dark" : "premium-card", className)}>
      {(title || action) && (
        <div className="mb-5 flex items-center justify-between gap-4">
          {title && <h2 className={clsx("font-display text-lg font-bold tracking-tight", dark ? "text-white" : "text-heading")}>{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatCard({ label, value, icon, glow }: {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  glow?: string;
}) {
  return (
    <div className="stat-glow premium-card flex items-center gap-4" style={{ "--glow-color": glow ?? "#00C2CB" } as React.CSSProperties}>
      <div
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-[0_12px_28px_-14px_rgba(0,194,203,0.7)]"
        style={{ background: `linear-gradient(145deg, ${glow ?? "#2DE0EA"}, ${glow ?? "#0A7A84"})` }}
      >
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-muted-brand">{label}</p>
        <p className="font-display text-3xl font-bold tracking-tight text-heading">{value}</p>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action, icon }: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[color:var(--line)] bg-[var(--surface)]/60 px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[color:var(--step-idle-bg)] text-muted-brand">
          {icon}
        </div>
      )}
      <p className="font-display text-lg font-bold text-heading">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-brand">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function PageHeader({ title, description, action, badge, dark }: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  badge?: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div>
        <div className="flex items-center gap-3">
          <h1 className={clsx("font-display text-2xl font-black tracking-tight md:text-3xl", dark ? "text-white" : "text-heading")}>{title}</h1>
          {badge}
        </div>
        {description && <p className={clsx("mt-2 text-sm", dark ? "text-slate-300" : "text-muted-brand")}>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function QuickAction({ href, label, icon, color }: {
  href: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <a
      href={href}
      className="group flex flex-col items-center gap-3 rounded-2xl border border-slate-300 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-600 dark:bg-slate-900"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-md transition group-hover:scale-110" style={{ background: color }}>
        {icon}
      </div>
      <span className="text-sm font-bold text-heading">{label}</span>
    </a>
  );
}

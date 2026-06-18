interface PageHeaderProps {
  title: string;
  /** Aktif çiftlik gibi bağlam satırı */
  subtitle?: string;
  /** Kısa sayfa açıklaması */
  description?: string;
  action?: React.ReactNode;
}

export function PageHeader({ title, subtitle, description, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline gap-2">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {subtitle && (
            <span className="text-base text-muted-foreground">— {subtitle}</span>
          )}
        </div>
        {description && (
          <p className="text-sm text-muted-foreground/80">{description}</p>
        )}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

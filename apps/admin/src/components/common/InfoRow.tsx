interface InfoRowProps {
  label: string;
  value?: string;
  children?: React.ReactNode;
}

export function InfoRow({ label, value, children }: InfoRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      {children ?? <span className="text-right text-sm font-semibold">{value ?? '—'}</span>}
    </div>
  );
}

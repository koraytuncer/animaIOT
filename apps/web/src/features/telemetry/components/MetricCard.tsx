import { Card, CardContent } from '@/components/ui/card';

interface MetricCardProps {
  icon: React.ElementType;
  label: string;
  value: string;
}

export function MetricCard({ icon: Icon, label, value }: MetricCardProps) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-6">
        <div className="rounded-full bg-neutral-100 p-3">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm text-neutral-500">{label}</p>
          <p className="text-xl font-semibold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

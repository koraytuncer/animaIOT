import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader } from '@repo/ui';
import { SystemAlarmRulesForm } from '../components/SystemAlarmRulesForm';
import { useSystemAlarmRule, useUpdateSystemAlarmRule } from '../hooks/useAlarmRules';

export function AlarmRulesContainer() {
  const { data: rule } = useSystemAlarmRule();
  const updateRule = useUpdateSystemAlarmRule();

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.alarmRules}
        description="Telemetri esiklerini ve varsayilan alarm davranisini yonetin."
      />
      <SystemAlarmRulesForm
        rule={rule}
        loading={updateRule.isPending}
        onSubmit={(values) => updateRule.mutate(values)}
      />
    </div>
  );
}

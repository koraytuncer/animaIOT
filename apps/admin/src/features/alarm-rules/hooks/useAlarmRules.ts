import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { alarmRulesService } from '../services/alarmRulesService';
import type { SystemAlarmRuleInput } from '../schemas/alarmRulesSchema';

export const SYSTEM_ALARM_RULE_KEY = ['admin', 'alarm-rules', 'system'] as const;

export function useSystemAlarmRule() {
  return useQuery({
    queryKey: SYSTEM_ALARM_RULE_KEY,
    queryFn: ({ signal }) => alarmRulesService.getSystemRule(signal),
  });
}

export function useUpdateSystemAlarmRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SystemAlarmRuleInput) => alarmRulesService.updateSystemRule(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: SYSTEM_ALARM_RULE_KEY }),
  });
}

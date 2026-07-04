import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { firmaAlarmRulesService } from '../services/firmaAlarmRulesService';
import type { FirmaAlarmRuleInput } from '../schemas/alarmRuleSchema';

export const FIRMA_ALARM_RULES_KEY = ['firma', 'alarm-rules'] as const;

export function useFirmaAlarmRule() {
  return useQuery({
    queryKey: FIRMA_ALARM_RULES_KEY,
    queryFn: firmaAlarmRulesService.get,
  });
}

export function useUpdateFirmaAlarmRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: FirmaAlarmRuleInput) => firmaAlarmRulesService.update(input),
    onSuccess: (rule) => qc.setQueryData(FIRMA_ALARM_RULES_KEY, rule),
  });
}

export function useResetFirmaAlarmRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: firmaAlarmRulesService.reset,
    onSuccess: (rule) => qc.setQueryData(FIRMA_ALARM_RULES_KEY, rule),
  });
}

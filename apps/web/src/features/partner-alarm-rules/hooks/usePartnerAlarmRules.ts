import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { partnerAlarmRulesService } from '../services/partnerAlarmRulesService';
import type { PartnerAlarmRuleInput } from '../schemas/alarmRuleSchema';

export const PARTNER_ALARM_RULES_KEY = ['partner', 'alarm-rules'] as const;

export function usePartnerAlarmRule() {
  return useQuery({
    queryKey: PARTNER_ALARM_RULES_KEY,
    queryFn: partnerAlarmRulesService.get,
  });
}

export function useUpdatePartnerAlarmRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: PartnerAlarmRuleInput) => partnerAlarmRulesService.update(input),
    onSuccess: (rule) => qc.setQueryData(PARTNER_ALARM_RULES_KEY, rule),
  });
}

export function useResetPartnerAlarmRule() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: partnerAlarmRulesService.reset,
    onSuccess: (rule) => qc.setQueryData(PARTNER_ALARM_RULES_KEY, rule),
  });
}

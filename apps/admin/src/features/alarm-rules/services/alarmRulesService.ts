import { http } from '@/core/api/http';
import type { SystemAlarmRule } from '../types/alarmRulesTypes';
import type { SystemAlarmRuleInput } from '../schemas/alarmRulesSchema';

export const alarmRulesService = {
  getSystemRule: async (signal?: AbortSignal): Promise<SystemAlarmRule> => {
    const { data } = await http.get<SystemAlarmRule>('/admin/alarm-rules/system', { signal });
    return data;
  },

  updateSystemRule: async (input: SystemAlarmRuleInput): Promise<SystemAlarmRule> => {
    const { data } = await http.put<SystemAlarmRule>('/admin/alarm-rules/system', input);
    return data;
  },
};

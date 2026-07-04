import { firmaHttp } from '@/core/api/firmaHttp';
import type { FirmaAlarmRule } from '../types/alarmRuleTypes';
import type { FirmaAlarmRuleInput } from '../schemas/alarmRuleSchema';

export const firmaAlarmRulesService = {
  get: async (): Promise<FirmaAlarmRule> => {
    const { data } = await firmaHttp.get<FirmaAlarmRule>('/firms/alarm-rules');
    return data;
  },

  update: async (input: FirmaAlarmRuleInput): Promise<FirmaAlarmRule> => {
    const { data } = await firmaHttp.put<FirmaAlarmRule>('/firms/alarm-rules', input);
    return data;
  },

  /** Firma override'ını siler — sistem varsayılanına geri dönülür. */
  reset: async (): Promise<FirmaAlarmRule> => {
    const { data } = await firmaHttp.delete<FirmaAlarmRule>('/firms/alarm-rules');
    return data;
  },
};

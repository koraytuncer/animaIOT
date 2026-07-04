import { partnerHttp } from '@/core/api/partnerHttp';
import type { PartnerAlarmRule } from '../types/alarmRuleTypes';
import type { PartnerAlarmRuleInput } from '../schemas/alarmRuleSchema';

export const partnerAlarmRulesService = {
  get: async (): Promise<PartnerAlarmRule> => {
    const { data } = await partnerHttp.get<PartnerAlarmRule>('/partners/alarm-rules');
    return data;
  },

  update: async (input: PartnerAlarmRuleInput): Promise<PartnerAlarmRule> => {
    const { data } = await partnerHttp.put<PartnerAlarmRule>('/partners/alarm-rules', input);
    return data;
  },

  /** Partner override'ını siler — sistem varsayılanına geri dönülür. */
  reset: async (): Promise<PartnerAlarmRule> => {
    const { data } = await partnerHttp.delete<PartnerAlarmRule>('/partners/alarm-rules');
    return data;
  },
};

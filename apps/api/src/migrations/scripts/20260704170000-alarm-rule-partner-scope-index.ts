import type { Migration } from '../runner';

/**
 * AlarmRule scope zincirine 'partner' eklendi. Mevcut { scope, entityId } unique
 * index'inin partialFilterExpression'ı sadece farm/device kapsıyordu; aynı
 * isimli index farklı opsiyonlarla yeniden yaratılamayacağı için eski index
 * silinir, şema autoIndex ile yenisini (partner dahil) oluşturur.
 */
export const alarmRulePartnerScopeIndex: Migration = {
  name: '20260704170000-alarm-rule-partner-scope-index',
  async up(db) {
    const alarmRules = db.collection('alarmrules');
    const indexes = await alarmRules.indexes();
    const target = indexes.find((idx) => idx.name === 'scope_1_entityId_1');
    if (target) {
      await alarmRules.dropIndex('scope_1_entityId_1');
      console.log('  → alarmrules scope_1_entityId_1 index silindi (partner scope için yeniden oluşturulacak)');
    } else {
      console.log('  → alarmrules scope_1_entityId_1 index bulunamadı, atlandı');
    }
  },
};

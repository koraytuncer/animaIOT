import type { Migration } from '../runner';

/**
 * AlarmRule scope zincirine 'firma' eklendi. Mevcut { scope, entityId } unique
 * index'inin partialFilterExpression'ı sadece farm/device kapsıyordu; aynı
 * isimli index farklı opsiyonlarla yeniden yaratılamayacağı için eski index
 * silinir, şema autoIndex ile yenisini (firma dahil) oluşturur.
 */
export const alarmRuleFirmaScopeIndex: Migration = {
  name: '20260704170000-alarm-rule-firma-scope-index',
  async up(db) {
    const alarmRules = db.collection('alarmrules');
    const indexes = await alarmRules.indexes();
    const target = indexes.find((idx) => idx.name === 'scope_1_entityId_1');
    if (target) {
      await alarmRules.dropIndex('scope_1_entityId_1');
      console.log('  → alarmrules scope_1_entityId_1 index silindi (firma scope için yeniden oluşturulacak)');
    } else {
      console.log('  → alarmrules scope_1_entityId_1 index bulunamadı, atlandı');
    }
  },
};

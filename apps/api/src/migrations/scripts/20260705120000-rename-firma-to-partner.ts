import type { Migration } from '../runner';

/**
 * Global Rename Migration:
 * 1. Renames 'firmas' collection to 'partners'.
 * 2. Renames all schema reference fields:
 *    - users.firmaId -> partnerId
 *    - devices.assignedToFirmId -> assignedToPartnerId
 *    - tickets.firmaId -> partnerId
 *    - alarms.firmaId -> partnerId
 *    - webhooks.firmaId -> partnerId
 *    - gateways.firmId -> partnerId
 *    - alarmrules: scope 'firma' -> 'partner'
 *    - auditlogs: action 'firm_approved' -> 'partner_approved', 'firm_suspended' -> 'partner_suspended'
 *    - auditlogs: targetEntity 'firm' -> 'partner'
 */
export const renameFirmaToPartner: Migration = {
  name: '20260705120000-rename-firma-to-partner',
  async up(db) {
    const firmasExists = (await db.listCollections({ name: 'firmas' }).toArray()).length > 0;
    const partnersExists = (await db.listCollections({ name: 'partners' }).toArray()).length > 0;

    if (firmasExists && !partnersExists) {
      await db.collection('firmas').rename('partners');
      console.log('  → firmas koleksiyonu partners olarak yeniden adlandırıldı.');
    } else if (firmasExists && partnersExists) {
      const firmasCount = await db.collection('firmas').countDocuments();
      if (firmasCount === 0) {
        await db.collection('firmas').drop();
        console.log('  → firmas bos koleksiyonu silindi (partners zaten mevcut).');
      } else {
        const firmasDocs = await db.collection('firmas').find().toArray();
        let merged = 0;
        let skipped = 0;
        for (const doc of firmasDocs) {
          const byId = await db.collection('partners').findOne({ _id: doc._id });
          const byEmail =
            typeof doc.email === 'string'
              ? await db.collection('partners').findOne({ email: doc.email })
              : null;
          if (byId || byEmail) {
            skipped++;
            continue;
          }
          await db.collection('partners').insertOne(doc);
          merged++;
        }
        await db.collection('firmas').drop();
        console.log(
          `  → firmas partners ile birlestirildi (${merged} kayit, ${skipped} atlandi), firmas silindi.`,
        );
      }
    } else {
      console.log('  → firmas koleksiyonu yok (zaten adlandırılmış veya temiz kurulum).');
    }

    // 2. Rename B2B fields in collections
    const userRes = await db.collection('users').updateMany({}, { $rename: { firmaId: 'partnerId' } });
    console.log(`  → users.firmaId -> partnerId (${userRes.modifiedCount} kayıt güncellendi)`);

    const deviceRes = await db.collection('devices').updateMany({}, { $rename: { assignedToFirmId: 'assignedToPartnerId' } });
    console.log(`  → devices.assignedToFirmId -> assignedToPartnerId (${deviceRes.modifiedCount} kayıt güncellendi)`);

    const ticketRes = await db.collection('tickets').updateMany({}, { $rename: { firmaId: 'partnerId' } });
    console.log(`  → tickets.firmaId -> partnerId (${ticketRes.modifiedCount} kayıt güncellendi)`);

    // alarm rules scope
    const ruleRes = await db.collection('alarmrules').updateMany({ scope: 'firma' }, { $set: { scope: 'partner' } });
    console.log(`  → alarmrules.scope firma->partner (${ruleRes.modifiedCount} kayıt güncellendi)`);

    // optional tables
    try {
      const alarmRes = await db.collection('alarms').updateMany({}, { $rename: { firmaId: 'partnerId' } });
      console.log(`  → alarms.firmaId -> partnerId (${alarmRes.modifiedCount} kayıt güncellendi)`);
    } catch (e) {
      // Ignore if alarms collection doesn't exist
    }

    try {
      const webhookRes = await db.collection('webhooks').updateMany({}, { $rename: { firmaId: 'partnerId' } });
      console.log(`  → webhooks.firmaId -> partnerId (${webhookRes.modifiedCount} kayıt güncellendi)`);
    } catch (e) {
      // Ignore if webhooks collection doesn't exist
    }

    try {
      const gatewayRes = await db.collection('gateways').updateMany({}, { $rename: { firmId: 'partnerId' } });
      console.log(`  → gateways.firmId -> partnerId (${gatewayRes.modifiedCount} kayıt güncellendi)`);
    } catch (e) {
      // Ignore if gateways collection doesn't exist
    }

    // 3. Rename AuditLog B2B fields
    try {
      const auditApprovedRes = await db.collection('auditlogs').updateMany({ action: 'firm_approved' }, { $set: { action: 'partner_approved' } });
      const auditSuspendedRes = await db.collection('auditlogs').updateMany({ action: 'firm_suspended' }, { $set: { action: 'partner_suspended' } });
      const auditTargetRes = await db.collection('auditlogs').updateMany({ targetEntity: 'firm' }, { $set: { targetEntity: 'partner' } });
      console.log(`  → auditlogs B2B aksiyonları güncellendi (${auditApprovedRes.modifiedCount + auditSuspendedRes.modifiedCount + auditTargetRes.modifiedCount} kayıt)`);
    } catch (e) {
      // Ignore if auditlogs collection doesn't exist
    }
  },
};

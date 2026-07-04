import { AccountType, AdminRole } from '@repo/types';
import type { Migration } from '../runner';

/**
 * admin@animalot.com hesabi role alani olmadan olusturulmus; RolesGuard
 * @MinAdminRole kontrolunde role eksikse forbidden dondugu icin bu hesap
 * hicbir kisitli islemi (cihaz silme, kullanici yonetimi vb.) yapamiyordu.
 */
export const fixMissingAdminRole: Migration = {
  name: '20260704120000-fix-missing-admin-role',
  async up(db) {
    const users = db.collection('users');
    const result = await users.updateOne(
      {
        email: 'admin@animalot.com',
        accountType: AccountType.Admin,
        $or: [{ role: { $exists: false } }, { role: null }],
      },
      { $set: { role: AdminRole.SuperAdmin, updatedAt: new Date() } },
    );
    console.log(`  → admin@animalot.com role superadmin yapildi (matched: ${result.matchedCount})`);
  },
};

import { Query, Schema, Types } from 'mongoose';

/**
 * Soft delete altyapisi.
 *
 * Uygulanan semaya `deletedAt` (default null) ve `deletedBy` alanlarini ekler,
 * tum okuma/guncelleme query'lerine otomatik `deletedAt: null` filtresi koyar.
 * Boylece silinen kayitlar varsayilan olarak sorgulara gelmez.
 *
 * Silinmis kayitlara erismek (restore/denetim) icin query'ye
 * `.setOptions({ withDeleted: true })` verilir ya da filtrede acikca `deletedAt`
 * kosulu belirtilir.
 *
 * NOT: unique index'ler bu plugin ile birlikte partial olmalidir
 * (`partialFilterExpression: { deletedAt: null }`) — aksi halde silinmis bir kayit
 * ayni benzersiz degerle yeni kayit olusturulmasini engeller.
 */

export interface SoftDeleteFields {
  deletedAt: Date | null;
  deletedBy?: Types.ObjectId;
}

interface WithDeletedOption {
  withDeleted?: boolean;
}

export function softDeletePlugin(schema: Schema): void {
  schema.add({
    deletedAt: { type: Date, default: null },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  });

  // Mongoose 9 modern (next'siz) query middleware stili
  function autoFilter(this: Query<unknown, unknown>) {
    const options = this.getOptions() as WithDeletedOption;
    if (!options.withDeleted && !('deletedAt' in this.getFilter())) {
      void this.where({ deletedAt: null });
    }
  }

  // find / findOne / findOneAndUpdate / findOneAndDelete / findOneAndReplace
  schema.pre(/^find/, autoFilter);
  // count / countDocuments
  schema.pre(/^count/, autoFilter);
  schema.pre('distinct', autoFilter);
  schema.pre('updateOne', autoFilter);
  schema.pre('updateMany', autoFilter);
  schema.pre('replaceOne', autoFilter);
}

/**
 * Soft delete update patch'i — `findByIdAndUpdate` / `updateMany` ile kullanilir.
 * `deletedBy` mevcutsa aktoru kaydeder.
 */
export function softDeletePatch(deletedBy?: string | Types.ObjectId): SoftDeleteFields {
  return {
    deletedAt: new Date(),
    deletedBy: deletedBy
      ? typeof deletedBy === 'string'
        ? new Types.ObjectId(deletedBy)
        : deletedBy
      : undefined,
  };
}

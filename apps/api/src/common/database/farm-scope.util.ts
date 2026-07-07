import { Types } from 'mongoose';

/** farmId alanı string veya ObjectId olarak saklanmış kayıtları kapsar. */
export function farmIdScopeFilter(farmId: string) {
  const objectId = new Types.ObjectId(farmId);
  return { farmId: { $in: [objectId, farmId] } };
}

/** Kullanıcının tüm çiftlikleri — string/ObjectId karışık farmId kayıtlarını kapsar. */
export function userFarmIdsScopeFilter(farmIds: Types.ObjectId[]) {
  const values = farmIds.flatMap((id) => [id, id.toString()]);
  return { farmId: { $in: values } };
}

/** Ref alanı (animalId, deviceId vb.) string veya ObjectId olarak saklanmış kayıtları kapsar. */
export function refIdIn(id: string) {
  if (!Types.ObjectId.isValid(id)) return { $in: [id] };
  return { $in: [new Types.ObjectId(id), id] };
}

/** İki ref id aynı kaydı mı gösteriyor (string/ObjectId farkını yok sayar). */
export function sameRefId(
  a: Types.ObjectId | string | undefined | null,
  b: Types.ObjectId | string | undefined | null,
): boolean {
  if (!a || !b) return false;
  return a.toString() === b.toString();
}

import i18n from '@/core/i18n';

export function getAnimalTypeLabel(key: string): string {
  return i18n.t(`animals:type.${key}`, { defaultValue: key });
}

export function getGenderLabel(key: string): string {
  return i18n.t(`animals:genderLabel.${key}`, { defaultValue: key });
}

export function getStatusLabel(key: string): string {
  return i18n.t(`animals:status.${key}`, { defaultValue: key });
}

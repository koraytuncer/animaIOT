import {
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  Globe,
  Package,
  Target,
} from 'lucide-react';
import type { RolloutTargetType } from '@/features/firmware/schemas/firmwareSchema';

export const ROLLOUT_STEPS = [
  { id: 1, label: 'Firmware', icon: Package },
  { id: 2, label: 'Hedef', icon: Target },
  { id: 3, label: 'Zamanlama', icon: Calendar },
  { id: 4, label: 'Onay', icon: CheckCircle2 },
] as const;

export const TARGET_TYPE_OPTIONS: {
  value: RolloutTargetType;
  label: string;
  icon: React.ElementType;
  description: string;
}[] = [
  { value: 'all', label: 'Tüm Cihazlar', icon: Globe, description: 'Seçili firmware ile uyumlu tüm OTA-aktif cihazlar' },
  { value: 'partners', label: 'Partnerya Göre', icon: Building2, description: 'Belirli partnerlara ait cihazlar' },
  { value: 'devices', label: 'Belirli Cihazlar', icon: Cpu, description: 'Tek tek seçilen cihazlar' },
];

export const CHANNEL_LABELS: Record<string, string> = {
  stable: 'Stable (Kararlı)',
  beta: 'Beta',
  dev: 'Dev (Geliştirici)',
};

export const STEP_DESCRIPTIONS: Record<number, string> = {
  1: 'Dağıtılacak sürümü seçin',
  2: 'Kimler güncellenecek?',
  3: 'Ne zaman başlasın?',
  4: 'Gözden geçir ve başlat',
};

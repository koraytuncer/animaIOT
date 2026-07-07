import {
  Building2,
  Calendar,
  CheckCircle2,
  Cpu,
  Globe,
  Package,
  Target,
} from 'lucide-react';
import { RolloutTargetType } from '@repo/types';
import { ROLLOUT_COPY } from '@/lib/adminCopy';

export const ROLLOUT_STEPS = [
  { id: 1, label: ROLLOUT_COPY.steps.firmware, icon: Package },
  { id: 2, label: ROLLOUT_COPY.steps.target, icon: Target },
  { id: 3, label: ROLLOUT_COPY.steps.schedule, icon: Calendar },
  { id: 4, label: ROLLOUT_COPY.steps.confirm, icon: CheckCircle2 },
] as const;

export const TARGET_TYPE_OPTIONS = [
  {
    value: RolloutTargetType.All,
    label: ROLLOUT_COPY.targetStep.options.all.label,
    icon: Globe,
    description: ROLLOUT_COPY.targetStep.options.all.description,
  },
  {
    value: RolloutTargetType.Partners,
    label: ROLLOUT_COPY.targetStep.options.partners.label,
    icon: Building2,
    description: ROLLOUT_COPY.targetStep.options.partners.description,
  },
  {
    value: RolloutTargetType.Devices,
    label: ROLLOUT_COPY.targetStep.options.devices.label,
    icon: Cpu,
    description: ROLLOUT_COPY.targetStep.options.devices.description,
  },
] as const;

export const CHANNEL_LABELS = ROLLOUT_COPY.channelLabels;

export const STEP_DESCRIPTIONS = ROLLOUT_COPY.stepDescriptions;

import { CheckCircle2, ChevronRight } from 'lucide-react';
import { cn } from '@repo/ui';
import { ROLLOUT_STEPS, STEP_DESCRIPTIONS } from './rollout-wizard.constants';

export function RolloutStepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-center justify-center gap-0 px-6 pb-4 pt-2 md:hidden">
      {ROLLOUT_STEPS.map((step, idx) => {
        const Icon = step.icon;
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <div key={step.id} className="flex items-center">
            <div className={cn(
              'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all',
              isActive && 'bg-primary text-primary-foreground',
              isDone && 'bg-primary/15 text-primary',
              !isActive && !isDone && 'text-muted-foreground',
            )}>
              <Icon className="size-3.5" />
              <span>{step.label}</span>
            </div>
            {idx < ROLLOUT_STEPS.length - 1 && (
              <ChevronRight className="mx-1 size-3.5 text-muted-foreground/40" />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function RolloutSidebarStepIndicator({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex flex-col gap-1">
      {ROLLOUT_STEPS.map((step, idx) => {
        const Icon = step.icon;
        const isActive = step.id === currentStep;
        const isDone = step.id < currentStep;
        return (
          <div key={step.id} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold transition-all',
                isActive && 'border-primary bg-primary text-primary-foreground',
                isDone && 'border-primary bg-primary/15 text-primary',
                !isActive && !isDone && 'border-border text-muted-foreground',
              )}>
                {isDone ? <CheckCircle2 className="size-4" /> : <Icon className="size-4" />}
              </div>
              {idx < ROLLOUT_STEPS.length - 1 && (
                <div className={cn('mt-1 w-0.5 flex-1 rounded-full', isDone ? 'bg-primary/40' : 'bg-border')} style={{ minHeight: 28 }} />
              )}
            </div>
            <div className="pb-7">
              <p className={cn('text-sm font-medium leading-tight', (isActive || isDone) ? 'text-foreground' : 'text-muted-foreground')}>
                {step.label}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{STEP_DESCRIPTIONS[step.id]}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

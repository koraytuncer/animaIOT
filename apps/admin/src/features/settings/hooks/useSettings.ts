import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { settingsService } from '../services/settingsService';
import type { SystemSettingsInput, SmtpSettingsInput } from '../schemas/settingsSchema';

export const SETTINGS_KEY = ['admin', 'settings'] as const;
export const SMTP_KEY = ['admin', 'settings', 'smtp'] as const;

export function useSettings() {
  return useQuery({
    queryKey: SETTINGS_KEY,
    queryFn: ({ signal }) => settingsService.getSettings(signal),
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SystemSettingsInput) => settingsService.updateSettings(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: SETTINGS_KEY }),
  });
}

export function useSmtpSettings() {
  return useQuery({
    queryKey: SMTP_KEY,
    queryFn: ({ signal }) => settingsService.getSmtp(signal),
  });
}

export function useUpdateSmtp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SmtpSettingsInput) => settingsService.updateSmtp(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: SMTP_KEY }),
  });
}

export function useTestSmtp() {
  return useMutation({
    mutationFn: () => settingsService.testSmtp(),
  });
}

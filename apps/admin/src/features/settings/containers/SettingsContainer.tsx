import { useState } from 'react';
import { PAGE_HEADERS } from '@/lib/adminCopy';
import { PageHeader, Button } from '@repo/ui';
import { GeneralSettingsForm } from '../components/GeneralSettingsForm';
import { SmtpSettingsForm } from '../components/SmtpSettingsForm';
import {
  useSettings,
  useUpdateSettings,
  useSmtpSettings,
  useUpdateSmtp,
  useTestSmtp,
} from '../hooks/useSettings';

type SettingsTab = 'general' | 'smtp';

export function SettingsContainer() {
  const [tab, setTab] = useState<SettingsTab>('general');

  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettings();
  const { data: smtpSettings } = useSmtpSettings();
  const updateSmtp = useUpdateSmtp();
  const testSmtp = useTestSmtp();

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title={PAGE_HEADERS.settings}
        description="Platform genelinde gecerli olan parametreleri yonetin."
      />

      <div className="mb-6 flex gap-2">
        <Button
          variant={tab === 'general' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTab('general')}
        >
          Genel
        </Button>
        <Button
          variant={tab === 'smtp' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setTab('smtp')}
        >
          E-posta / SMTP
        </Button>
      </div>

      {tab === 'general' && (
        <GeneralSettingsForm
          settings={settings}
          loading={updateSettings.isPending}
          onSubmit={(values) => updateSettings.mutate(values)}
        />
      )}
      {tab === 'smtp' && (
        <SmtpSettingsForm
          settings={smtpSettings}
          loading={updateSmtp.isPending}
          testLoading={testSmtp.isPending}
          onSubmit={(values) => updateSmtp.mutate(values)}
          onTest={() => testSmtp.mutate()}
        />
      )}
    </div>
  );
}

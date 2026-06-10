import { getSettings } from '@/lib/settings';
import SettingsForm from '@/app/components/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <div className="px-8 py-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-gray-400 text-sm mt-1">
          Configure system preferences and attendance rules.
        </p>
      </div>

      <SettingsForm
        startTime={settings.startTime}
        lateCutoff={settings.lateCutoff}
        endTime={settings.endTime}
      />
    </div>
  );
}

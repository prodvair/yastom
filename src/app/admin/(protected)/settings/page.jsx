import { getSettings } from '@/lib/settings'
import SettingsEditor from '@/components/admin/SettingsEditor'

export const dynamic = 'force-dynamic'

export default async function AdminSettingsPage() {
    const settings = await getSettings()
    return <SettingsEditor initialSettings={settings} />
}

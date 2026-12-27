import { getLeads } from '@/lib/storage'
import LeadsManager from '@/components/admin/LeadsManager'

export const dynamic = 'force-dynamic'

export default async function AdminLeadsPage() {
    const leads = await getLeads()
    return <LeadsManager initialLeads={leads} />
}

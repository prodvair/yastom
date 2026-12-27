import { getContent } from '@/lib/storage'
import AdminEditor from '@/components/admin/AdminEditor'

export const dynamic = 'force-dynamic'

export default async function AdminContentPage() {
    const content = await getContent()
    return <AdminEditor initialContent={content} />
}

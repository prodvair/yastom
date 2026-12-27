import { redirect } from 'next/navigation'
import { isAuthenticated } from '@/lib/auth'
import AdminShell from '@/components/admin/AdminShell'

export const dynamic = 'force-dynamic'

export default async function AdminProtectedLayout({ children }) {
    if (!(await isAuthenticated())) redirect('/admin/login')
    return <AdminShell>{children}</AdminShell>
}

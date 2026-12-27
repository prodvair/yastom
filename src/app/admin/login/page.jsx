import { redirect } from 'next/navigation'
import { isAdminConfigured, isAuthenticated } from '@/lib/auth'
import LoginForm from '@/components/admin/LoginForm'

export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
    if (await isAuthenticated()) redirect('/admin')
    return <LoginForm configured={isAdminConfigured()} />
}

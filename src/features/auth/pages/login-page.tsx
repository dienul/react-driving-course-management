import { PublicShell } from '@/components/layout/public-shell'
import { LoginForm } from '@/features/auth/components/login-form'

export function LoginPage() {
  return (
    <PublicShell>
      <LoginForm />
    </PublicShell>
  )
}

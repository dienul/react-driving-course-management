import { PublicShell } from '@/components/layout/public-shell'
import { RegisterForm } from '@/features/auth/components/register-form'

export function RegisterPage() {
  return (
    <PublicShell>
      <RegisterForm />
    </PublicShell>
  )
}

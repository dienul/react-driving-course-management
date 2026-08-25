import { LogOutIcon, XIcon } from 'lucide-react'
import { type ComponentProps, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { publicRoutes } from '@/constants/routes'
import { useAuth } from '@/hooks/use-auth'

interface LogoutButtonProps {
  className?: string
  showLabel?: boolean
  variant?: ComponentProps<typeof Button>['variant']
}

export function LogoutButton({
  className,
  showLabel = true,
  variant = 'outline',
}: LogoutButtonProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!isOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  function handleLogout() {
    setIsOpen(false)
    logout()
    toast.success('Anda telah keluar dari akun.')
    void navigate(publicRoutes.login, { replace: true })
  }

  return (
    <>
      <Button
        variant={variant}
        className={className}
        aria-label={showLabel ? undefined : 'Keluar dari akun'}
        onClick={() => setIsOpen(true)}
      >
        <LogOutIcon aria-hidden="true" />
        {showLabel ? 'Keluar' : null}
      </Button>

      {isOpen
        ? createPortal(
            <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/45 px-3 pb-3 sm:items-center sm:p-6">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="logout-dialog-title"
                aria-describedby="logout-dialog-description"
                className="safe-area-bottom w-full max-w-md rounded-3xl bg-surface p-6 shadow-2xl sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <LogOutIcon className="size-5" aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    className="flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Tutup konfirmasi keluar"
                    onClick={() => setIsOpen(false)}
                  >
                    <XIcon className="size-5" aria-hidden="true" />
                  </button>
                </div>

                <h2
                  id="logout-dialog-title"
                  className="mt-5 text-xl font-extrabold tracking-tight"
                >
                  Keluar dari akun?
                </h2>
                <p
                  id="logout-dialog-description"
                  className="mt-2 text-sm leading-7 text-muted-foreground"
                >
                  Anda perlu masuk kembali untuk melanjutkan aktivitas di
                  platform.
                </p>

                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsOpen(false)}
                  >
                    Batal
                  </Button>
                  <Button onClick={handleLogout}>Ya, keluar</Button>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}

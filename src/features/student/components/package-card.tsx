import { ArrowRightIcon, Clock3Icon, GraduationCapIcon } from 'lucide-react'
import { Link } from 'react-router'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { getStudentPackageRoute } from '@/constants/routes'
import type { CoursePackage } from '@/features/student/types/student'
import { formatCurrency } from '@/lib/format'

export function PackageCard({ coursePackage }: { coursePackage: CoursePackage }) {
  const totalSessions = Math.ceil(coursePackage.total_hours / 2)

  return (
    <Card className="h-full gap-0 overflow-hidden py-0 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="flex flex-1 flex-col px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary text-primary">
            <GraduationCapIcon className="size-5" aria-hidden="true" />
          </span>
          <Badge variant={coursePackage.level === 'PEMULA' ? 'default' : 'secondary'}>
            {coursePackage.level === 'PEMULA' ? 'Pemula' : 'Dasar'}
          </Badge>
        </div>
        <h2 className="mt-5 text-lg font-bold">{coursePackage.name}</h2>
        <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
          {coursePackage.description ??
            'Latihan mengemudi terarah bersama instruktur berpengalaman.'}
        </p>
        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Clock3Icon className="size-4" aria-hidden="true" />
          {coursePackage.total_hours} jam · {totalSessions} sesi latihan
        </div>
        <p className="mt-5 text-xl font-extrabold tracking-tight text-primary">
          {formatCurrency(coursePackage.price)}
        </p>
      </CardContent>
      <CardFooter className="px-5 pt-1 pb-5">
        <Button asChild className="w-full" variant="outline">
          <Link to={getStudentPackageRoute(coursePackage.id)}>
            Lihat detail <ArrowRightIcon aria-hidden="true" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

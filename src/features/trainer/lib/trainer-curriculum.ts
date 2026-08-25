import type {
  TrainerCurriculumSkill,
  TrainerSessionAssessment,
  TrainerStudentProgress,
} from '@/features/trainer/types/training-process'
import type { SkillStatus } from '@/types/common'

const seededMaterials = [
  {
    name: 'Pengenalan Kendaraan',
    skills: [
      'Pemeriksaan Kendaraan',
      'Instrumen dan Dashboard',
      'Posisi Mengemudi',
    ],
  },
  {
    name: 'Menjalankan Kendaraan',
    skills: [
      'Menghidupkan dan Mematikan Mesin',
      'Pengoperasian Kopling',
      'Pemindahan Gigi',
      'Mulai dan Berhenti',
    ],
  },
  {
    name: 'Mengendalikan Kendaraan',
    skills: [
      'Kontrol Kemudi',
      'Pengereman',
      'Kontrol Kecepatan',
      'Berbelok',
    ],
  },
  {
    name: 'Menjalankan Kendaraan di Jalan Raya',
    skills: [
      'Observasi Lalu Lintas',
      'Penggunaan Spion dan Lampu Sein',
      'Pindah Lajur',
      'Rambu dan Etika Berkendara',
    ],
  },
  {
    name: 'Memundurkan Kendaraan dan Parkir',
    skills: ['Mundur Lurus', 'Parkir Paralel', 'Parkir Seri', 'Parkir Mundur'],
  },
] as const

function seededCurriculum(): TrainerCurriculumSkill[] {
  let subMaterialId = 0

  return seededMaterials.flatMap((material, index) =>
    material.skills.map((name) => ({
      material_id: index + 1,
      material_name: material.name,
      sub_material_id: ++subMaterialId,
      sub_material_name: name,
    })),
  )
}

export function getTrainerCurriculum(
  progress: TrainerStudentProgress | undefined,
  assessments: TrainerSessionAssessment[],
) {
  const curriculum = seededCurriculum()
  const backendSkills = [
    ...(progress?.previous_sessions.flatMap((session) => session.assessments) ??
      []),
    ...assessments,
  ]

  for (const skill of backendSkills) {
    const existingIndex = curriculum.findIndex(
      (item) =>
        item.material_name === skill.material_name &&
        item.sub_material_name === skill.sub_material_name,
    )
    const actualSkill: TrainerCurriculumSkill = {
      material_id: skill.material_id,
      material_name: skill.material_name,
      sub_material_id: skill.sub_material_id,
      sub_material_name: skill.sub_material_name,
    }

    if (existingIndex >= 0) curriculum[existingIndex] = actualSkill
    else if (
      !curriculum.some((item) => item.sub_material_id === skill.sub_material_id)
    ) {
      curriculum.push(actualSkill)
    }
  }

  return curriculum
}

export function getLatestStudentSkills(progress: TrainerStudentProgress) {
  const latest = new Map<number, TrainerSessionAssessment>()

  for (const session of progress.previous_sessions) {
    for (const assessment of session.assessments) {
      if (!latest.has(assessment.sub_material_id)) {
        latest.set(assessment.sub_material_id, assessment)
      }
    }
  }

  return latest
}

export function calculateStudentSkillProgress(
  progress: TrainerStudentProgress,
  curriculum: TrainerCurriculumSkill[],
) {
  const statuses: Record<SkillStatus, number> = {
    NOT_STARTED: 0,
    PRACTICED: 1,
    MASTERED: 2,
  }
  const latest = getLatestStudentSkills(progress)
  const obtained = [...latest.values()].reduce(
    (total, skill) => total + statuses[skill.skill_status],
    0,
  )
  const percentage = curriculum.length
    ? Math.round((obtained / (curriculum.length * 2)) * 100)
    : 0

  return {
    percentage: Math.min(100, percentage),
    assessed: latest.size,
    mastered: [...latest.values()].filter(
      (skill) => skill.skill_status === 'MASTERED',
    ).length,
    latest,
  }
}

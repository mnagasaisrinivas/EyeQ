import type { PatientFormValues, PredictionResult } from '../types'
import type { PredictionLabel } from '../types'

type ApiClassProbability = {
  label: string
  probability: number
}

type ApiScan = {
  id: string
  patient_name: string
  patient_id: string
  age: number
  gender: 'Male' | 'Female' | 'Other'
  eye_examined: 'Left' | 'Right' | 'Both'
  scan_date: string
  prediction: string
  confidence: number
  class_breakdown: ApiClassProbability[]
  oct_image_url: string
  created_at: string
}

type PaginatedScansResponse = {
  items: ApiScan[]
  total: number
  page: number
  page_size: number
}

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? ''

function toPredictionResult(scan: ApiScan): PredictionResult {
  const isPredictionLabel = (value: string): value is PredictionLabel =>
    value === 'Normal' || value === 'Dry AMD' || value === 'Wet AMD'

  const normalizedPrediction =
    isPredictionLabel(scan.prediction)
      ? scan.prediction
      : 'Normal'

  const normalizedBreakdown = scan.class_breakdown
    .map((entry) => {
      if (isPredictionLabel(entry.label)) {
        return {
          label: entry.label as PredictionLabel,
          probability: entry.probability,
        }
      }

      return null
    })
    .filter((entry): entry is PredictionResult['classBreakdown'][number] => entry !== null)

  const breakdown: PredictionResult['classBreakdown'] =
    normalizedBreakdown.length > 0
      ? normalizedBreakdown
      : [
          { label: 'Normal', probability: 0 },
          { label: 'Dry AMD', probability: 0 },
          { label: 'Wet AMD', probability: 0 },
        ]

  return {
    id: scan.id,
    patientName: scan.patient_name,
    patientId: scan.patient_id,
    age: scan.age,
    gender: scan.gender,
    eyeExamined: scan.eye_examined,
    scanDate: scan.scan_date,
    prediction: normalizedPrediction,
    confidence: scan.confidence,
    classBreakdown: breakdown,
    octImageUrl: scan.oct_image_url,
    timestamp: scan.created_at,
  }
}

export async function createScan(
  patient: PatientFormValues,
  file: File,
): Promise<PredictionResult> {
  const formData = new FormData()
  formData.append('patient_name', patient.patientName)
  formData.append('patient_id', patient.patientId)
  formData.append('age', String(patient.age))
  formData.append('gender', patient.gender)
  formData.append('eye_examined', patient.eyeExamined)
  formData.append('scan_date', patient.scanDate)
  formData.append('oct_image', file)

  const response = await fetch(`${API_BASE}/api/v1/scans/`, {
    method: 'POST',
    body: formData,
  })

  if (!response.ok) {
    throw new Error('Failed to create scan')
  }

  const data = (await response.json()) as ApiScan
  return toPredictionResult(data)
}

export async function fetchScans(
  page = 1,
  pageSize = 50,
): Promise<{ items: PredictionResult[]; total: number }> {
  const response = await fetch(
    `${API_BASE}/api/v1/scans/?page=${page}&page_size=${pageSize}`,
  )

  if (!response.ok) {
    throw new Error('Failed to fetch scans')
  }

  const data = (await response.json()) as PaginatedScansResponse
  return {
    items: data.items.map(toPredictionResult),
    total: data.total,
  }
}

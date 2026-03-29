export type Gender = 'Male' | 'Female' | 'Other'
export type EyeExamined = 'Left' | 'Right' | 'Both'
export type PredictionLabel = 'Normal' | 'Dry AMD' | 'Wet AMD'

export type PatientFormValues = {
  patientName: string
  patientId: string
  age: number
  gender: Gender
  eyeExamined: EyeExamined
  scanDate: string
}

export type PatientFormDraft = {
  patientName: string
  patientId: string
  age: number | ''
  gender: Gender | ''
  eyeExamined: EyeExamined | ''
  scanDate: string
}

export type PredictionBreakdown = {
  label: PredictionLabel
  probability: number
}

export type PredictionResult = {
  id: string
  patientName: string
  patientId: string
  age: number
  gender: Gender
  eyeExamined: EyeExamined
  scanDate: string
  prediction: PredictionLabel
  confidence: number
  classBreakdown: PredictionBreakdown[]
  octImageUrl: string
  timestamp: string
}

export type ToastState = {
  id: string
  message: string
  type: 'success' | 'error'
}

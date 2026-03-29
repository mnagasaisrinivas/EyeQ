import type { PatientFormValues, PredictionLabel, PredictionResult } from '../types'

const wait = (timeMs: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, timeMs)
  })

const predictionLabels: PredictionLabel[] = ['Normal', 'Dry AMD', 'Wet AMD']

const makeBreakdown = (winner: PredictionLabel) => {
  const base: Record<PredictionLabel, number> = {
    Normal: 5,
    'Dry AMD': 5,
    'Wet AMD': 5,
  }

  base[winner] = 75 + Math.floor(Math.random() * 20)
  const remaining = 100 - base[winner]
  const others = predictionLabels.filter((label) => label !== winner)

  base[others[0]] = Math.floor(remaining * 0.6)
  base[others[1]] = remaining - base[others[0]]

  return predictionLabels.map((label) => ({
    label,
    probability: base[label],
  }))
}

export async function predictOCT(
  file: File,
  patient: PatientFormValues,
): Promise<PredictionResult> {
  await wait(2200)

  const prediction =
    predictionLabels[Math.floor(Math.random() * predictionLabels.length)]

  return {
    id: crypto.randomUUID(),
    ...patient,
    prediction,
    confidence: 70 + Math.floor(Math.random() * 28),
    classBreakdown: makeBreakdown(prediction),
    octImageUrl: URL.createObjectURL(file),
    timestamp: new Date().toISOString(),
  }
}

import { createFileRoute, redirect, useNavigate } from '@tanstack/react-router'
import { BookmarkPlus, RefreshCw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ClassBreakdown } from '../components/ClassBreakdown'
import { ConfidenceBar } from '../components/ConfidenceBar'
import { ResultBadge } from '../components/ResultBadge'
import { SectionHeader } from '../components/SectionHeader'
import { Toast } from '../components/Toast'
import { formatDate } from '../lib/utils'
import { useAppStore } from '../store/useAppStore'
import type { ToastState } from '../types'

export const Route = createFileRoute('/results')({
  beforeLoad: () => {
    if (!useAppStore.getState().result) {
      throw redirect({ to: '/' })
    }
  },
  component: ResultsPage,
})

function ResultsPage() {
  const navigate = useNavigate()
  const [toast, setToast] = useState<ToastState | null>(null)

  const result = useAppStore((state) => state.result)
  const history = useAppStore((state) => state.history)
  const addToHistory = useAppStore((state) => state.addToHistory)
  const clearCurrent = useAppStore((state) => state.clearCurrent)

  if (!result) {
    return null
  }

  const alreadySaved = useMemo(
    () => history.some((entry) => entry.id === result.id),
    [history, result.id],
  )

  return (
    <>
      <div className="mx-auto grid w-full max-w-[960px] grid-cols-1 gap-6 lg:grid-cols-[1.6fr_1fr]">
        <section className="rounded-xl border border-field-border bg-surface p-5 sm:p-6">
          <SectionHeader title="OCT Scan" />
          <div className="h-[360px] overflow-hidden rounded-xl border border-field-border bg-field">
            <img
              src={result.octImageUrl}
              alt={`OCT scan for ${result.patientName}`}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="mt-4 grid grid-cols-1 gap-2 font-mono text-xs text-text-secondary sm:grid-cols-2">
            <p>
              Patient: <span className="text-text-primary">{result.patientName}</span> · ID:{' '}
              <span className="text-text-primary">{result.patientId}</span>
            </p>
            <p>
              Age: <span className="text-text-primary">{result.age}</span> · Gender:{' '}
              <span className="text-text-primary">{result.gender}</span>
            </p>
            <p>
              Eye: <span className="text-text-primary">{result.eyeExamined}</span> · Date:{' '}
              <span className="text-text-primary">{formatDate(result.scanDate)}</span>
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-field-border bg-surface p-5 sm:p-6">
          <SectionHeader title="Diagnosis" />

          <ResultBadge prediction={result.prediction} />

          <div className="mt-6">
            <ConfidenceBar value={result.confidence} prediction={result.prediction} />
          </div>

          <div className="mt-6">
            <ClassBreakdown breakdown={result.classBreakdown} />
          </div>

          <div className="mt-7 space-y-3">
            <button
              type="button"
              disabled={alreadySaved}
              onClick={() => {
                addToHistory(result)
                setToast({
                  id: crypto.randomUUID(),
                  message: 'Saved to history',
                  type: 'success',
                })
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-accent px-4 py-3 font-mono text-xs uppercase tracking-[0.2em] text-accent disabled:cursor-not-allowed disabled:opacity-45 active:scale-[0.97]"
            >
              <BookmarkPlus className="h-4 w-4" />
              {alreadySaved ? 'Saved' : 'Save to History'}
            </button>

            <button
              type="button"
              onClick={() => {
                clearCurrent()
                navigate({ to: '/' })
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-field-border bg-field px-4 py-3 font-mono text-xs uppercase tracking-[0.2em] text-text-secondary hover:text-text-primary active:scale-[0.97]"
            >
              <RefreshCw className="h-4 w-4" />
              New Scan
            </button>
          </div>
        </section>
      </div>

      <Toast toast={toast} onClose={() => setToast(null)} />
    </>
  )
}

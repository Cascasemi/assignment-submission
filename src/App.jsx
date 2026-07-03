import { useCallback, useEffect, useState } from 'react'
import SplashScreen from './components/SplashScreen'
import SubmissionForm from './components/SubmissionForm'
import SuccessScreen from './components/SuccessScreen'
import { fetchOpenAssignments } from './lib/airtable'

const SPLASH_DURATION_MS = 1600

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [status, setStatus] = useState('loading') // loading | ready | error
  const [assignments, setAssignments] = useState([])
  const [loadError, setLoadError] = useState('')
  const [submittedAssignmentName, setSubmittedAssignmentName] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), SPLASH_DURATION_MS)
    return () => clearTimeout(timer)
  }, [])

  const loadAssignments = useCallback(async () => {
    setStatus('loading')
    setLoadError('')
    try {
      const open = await fetchOpenAssignments()
      setAssignments(open)
      setStatus('ready')
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load assignments.')
      setStatus('error')
    }
  }, [])

  useEffect(() => {
    loadAssignments()
  }, [loadAssignments])

  function handleAssignmentExpired(assignmentId) {
    setAssignments((prev) => prev.filter((a) => a.id !== assignmentId))
  }

  function handleSubmitted(assignmentName) {
    setSubmittedAssignmentName(assignmentName)
  }

  function handleSubmitAnother() {
    setSubmittedAssignmentName(null)
    loadAssignments()
  }

  if (showSplash) return <SplashScreen />

  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-100 px-4 py-10 dark:bg-slate-950 animate-fade-in">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Assignment Submission</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Upload your completed work before the deadline.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {status === 'loading' && (
            <div className="flex flex-col items-center gap-3 py-8 text-slate-500 dark:text-slate-400">
              <svg className="h-6 w-6 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
              </svg>
              <p className="text-sm">Loading assignments…</p>
            </div>
          )}

          {status === 'error' && (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <p className="text-sm text-rose-600 dark:text-rose-400">{loadError}</p>
              <button
                type="button"
                onClick={loadAssignments}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Try again
              </button>
            </div>
          )}

          {status === 'ready' && submittedAssignmentName && (
            <SuccessScreen assignmentName={submittedAssignmentName} onSubmitAnother={handleSubmitAnother} />
          )}

          {status === 'ready' && !submittedAssignmentName && assignments.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <svg className="h-8 w-8 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3h.008v.008H12v-.008ZM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
              </svg>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No assignments are currently open for submission</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">Please check back later.</p>
            </div>
          )}

          {status === 'ready' && !submittedAssignmentName && assignments.length > 0 && (
            <SubmissionForm assignments={assignments} onAssignmentExpired={handleAssignmentExpired} onSubmitted={handleSubmitted} />
          )}
        </div>
      </div>
    </div>
  )
}

export default App

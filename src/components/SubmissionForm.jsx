import { useEffect, useMemo, useState } from 'react'
import FileDropzone from './FileDropzone'
import { isAssignmentStillOpen, submitAssignment } from '../lib/airtable'
import { validateFile } from '../lib/fileValidation'

const SECTIONS = ['A', 'B']

export default function SubmissionForm({ assignments, onAssignmentExpired, onSubmitted }) {
  const [fullName, setFullName] = useState('')
  const [indexNumber, setIndexNumber] = useState('')
  const [section, setSection] = useState('')
  const [assignmentId, setAssignmentId] = useState('')
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fileErrorMessage = useMemo(() => (file ? validateFile(file) : ''), [file])

  useEffect(() => {
    if (assignmentId && !assignments.some((a) => a.id === assignmentId)) {
      setAssignmentId('')
    }
  }, [assignments, assignmentId])

  const isFormValid =
    fullName.trim().length > 0 &&
    indexNumber.trim().length > 0 &&
    SECTIONS.includes(section) &&
    Boolean(assignmentId) &&
    Boolean(file) &&
    !fileErrorMessage

  function handleFileSelect(selected) {
    const error = validateFile(selected)
    setFile(selected)
    setFileError(error ?? '')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSubmitError('')

    if (!isFormValid || isSubmitting) return

    setIsSubmitting(true)
    try {
      const stillOpen = await isAssignmentStillOpen(assignmentId)
      if (!stillOpen) {
        setSubmitError('The deadline for this assignment has passed.')
        onAssignmentExpired(assignmentId)
        return
      }

      const submittedAssignment = assignments.find((a) => a.id === assignmentId)
      await submitAssignment({
        studentName: fullName.trim(),
        indexNumber: indexNumber.trim(),
        section,
        assignmentId,
        file,
      })
      onSubmitted(submittedAssignment?.name ?? 'your assignment')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Full Name <span className="text-rose-500">*</span>
        </label>
        <input
          id="fullName"
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Ama Owusu"
          disabled={isSubmitting}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
        />
      </div>

      <div>
        <label htmlFor="indexNumber" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Index Number <span className="text-rose-500">*</span>
        </label>
        <input
          id="indexNumber"
          type="text"
          value={indexNumber}
          onChange={(e) => setIndexNumber(e.target.value)}
          placeholder="SRI.41.002.XXX.XX"
          disabled={isSubmitting}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-white dark:placeholder:text-slate-500"
        />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Section <span className="text-rose-500">*</span>
        </span>
        <div className="grid grid-cols-2 gap-2">
          {SECTIONS.map((s) => (
            <button
              key={s}
              type="button"
              disabled={isSubmitting}
              onClick={() => setSection(s)}
              aria-pressed={section === s}
              className={`rounded-lg border px-3.5 py-2.5 text-sm font-medium transition-colors disabled:opacity-60 ${
                section === s
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:border-indigo-400 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200'
              }`}
            >
              Section {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="assignment" className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
          Assignment <span className="text-rose-500">*</span>
        </label>
        <select
          id="assignment"
          value={assignmentId}
          onChange={(e) => setAssignmentId(e.target.value)}
          disabled={isSubmitting}
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
        >
          <option value="" disabled>
            Select an assignment
          </option>
          {assignments.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name} &middot; due {a.deadline.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
            </option>
          ))}
        </select>
      </div>

      <FileDropzone file={file} onFileSelect={handleFileSelect} error={fileError} disabled={isSubmitting} />

      {submitError && (
        <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
          {submitError}
        </p>
      )}

      <button
        type="submit"
        disabled={!isFormValid || isSubmitting}
        className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:focus-visible:ring-offset-slate-900 dark:disabled:bg-slate-700 dark:disabled:text-slate-400"
      >
        {isSubmitting && (
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4Z" />
          </svg>
        )}
        {isSubmitting ? 'Submitting…' : 'Submit Assignment'}
      </button>
    </form>
  )
}

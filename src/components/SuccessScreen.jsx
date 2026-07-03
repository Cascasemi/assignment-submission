export default function SuccessScreen({ assignmentName, onSubmitAnother }) {
  return (
    <div className="flex flex-col items-center gap-4 py-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-500/15">
        <svg className="h-9 w-9 text-emerald-600 dark:text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
      </div>
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Submission received</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Your work for <span className="font-medium text-slate-900 dark:text-white">{assignmentName}</span> has been
          submitted successfully.
        </p>
      </div>
      <button
        type="button"
        onClick={onSubmitAnother}
        className="mt-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900"
      >
        Submit another assignment
      </button>
    </div>
  )
}

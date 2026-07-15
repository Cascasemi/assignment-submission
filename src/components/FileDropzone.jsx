import { useRef, useState } from 'react'
import { formatFileSize } from '../lib/fileValidation'

export default function FileDropzone({ file, onFileSelect, error, disabled }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    if (disabled) return
    const dropped = e.dataTransfer.files?.[0]
    if (dropped) onFileSelect(dropped)
  }

  function handleChange(e) {
    const selected = e.target.files?.[0]
    if (selected) onFileSelect(selected)
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-200">
        Document <span className="text-rose-500">*</span>
      </label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={`w-full rounded-xl border-2 border-dashed p-5 text-center transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10'
            : error
              ? 'border-rose-400 bg-rose-50 dark:border-rose-500/60 dark:bg-rose-500/10'
              : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/50 dark:border-slate-600 dark:bg-slate-800/50 dark:hover:border-indigo-500'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".doc,.docx,.pdf,.zip,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,application/zip,application/x-zip-compressed"
          onChange={handleChange}
          disabled={disabled}
          className="hidden"
        />
        {file ? (
          <div className="flex flex-col items-center gap-1">
            <svg className="h-7 w-7 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
            <p className="truncate max-w-full text-sm font-medium text-slate-800 dark:text-slate-100">{file.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{formatFileSize(file.size)} &middot; tap to replace</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1">
            <svg className="h-7 w-7 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16.5V9m0 0-3 3m3-3 3 3M6.75 19.5a4.5 4.5 0 0 1-1.41-8.775 5.25 5.25 0 0 1 10.233-2.33 3.75 3.75 0 0 1 4.157 3.712 4.5 4.5 0 0 1-1.16 8.878 4.44 4.44 0 0 1-.44.015H6.75Z" />
            </svg>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Tap to upload or drag and drop</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">.doc, .docx, .pdf, or .zip &middot; max 5MB</p>
          </div>
        )}
      </button>
      {error && <p className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  )
}

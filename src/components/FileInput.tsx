import { useRef } from 'react'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png']
const MAX_BYTES = 10 * 1024 * 1024 // 10 MB

interface Props {
  label: string
  file: File | null
  onChange: (file: File | null, error: string | null) => void
  disabled: boolean
}

export function FileInput({ label, file, onChange, disabled }: Props) {
  const ref = useRef<HTMLInputElement>(null)

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null
    if (!picked) {
      onChange(null, null)
      return
    }
    if (!ACCEPTED_TYPES.includes(picked.type)) {
      onChange(null, 'Only JPG or PNG files are accepted.')
      e.target.value = ''
      return
    }
    if (picked.size > MAX_BYTES) {
      onChange(null, 'File must be 10 MB or smaller.')
      e.target.value = ''
      return
    }
    onChange(picked, null)
  }

  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <div
        className={`flex items-center gap-3 rounded-lg border-2 border-dashed px-4 py-3 transition-colors ${
          disabled
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed'
            : 'border-gray-300 bg-white hover:border-indigo-400 cursor-pointer'
        }`}
        onClick={() => !disabled && ref.current?.click()}
      >
        <input
          ref={ref}
          type="file"
          accept=".jpg,.jpeg,.png"
          className="hidden"
          onChange={handleChange}
          disabled={disabled}
        />
        <svg
          className={`h-5 w-5 flex-shrink-0 ${file ? 'text-indigo-500' : 'text-gray-400'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.5}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 9.75h.008v.008H3V9.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <span className={`truncate text-sm ${file ? 'text-gray-800' : 'text-gray-400'}`}>
          {file ? file.name : 'Click to select a JPG or PNG (max 10 MB)'}
        </span>
        {file && !disabled && (
          <button
            type="button"
            className="ml-auto flex-shrink-0 text-xs text-gray-400 hover:text-red-500"
            onClick={(e) => {
              e.stopPropagation()
              onChange(null, null)
              if (ref.current) ref.current.value = ''
            }}
          >
            Remove
          </button>
        )}
      </div>
    </div>
  )
}

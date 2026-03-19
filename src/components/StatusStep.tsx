type StepStatus = 'pending' | 'active' | 'done' | 'error'

interface Props {
  label: string
  status: StepStatus
}

export function StatusStep({ label, status }: Props) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
        {status === 'done' && (
          <svg className="w-5 h-5 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        )}
        {status === 'active' && (
          <svg className="w-5 h-5 text-indigo-500 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
          </svg>
        )}
        {status === 'error' && (
          <svg className="w-5 h-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        )}
        {status === 'pending' && (
          <div className="w-3 h-3 rounded-full border-2 border-gray-300" />
        )}
      </div>
      <span
        className={`text-sm ${
          status === 'active'
            ? 'text-indigo-600 font-medium'
            : status === 'done'
              ? 'text-green-700'
              : status === 'error'
                ? 'text-red-600'
                : 'text-gray-400'
        }`}
      >
        {label}
      </span>
    </div>
  )
}

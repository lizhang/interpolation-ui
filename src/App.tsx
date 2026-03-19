import { useState } from 'react'
import { FileInput } from './components/FileInput'
import { StatusStep } from './components/StatusStep'
import { createUploadSession, uploadToS3 } from './api/uploads'
import { submitJob } from './api/jobs'

type Step = 'idle' | 'creating-session' | 'uploading-files' | 'submitting-job' | 'done' | 'error'

function stepStatus(current: Step, target: Step) {
  const order: Step[] = ['idle', 'creating-session', 'uploading-files', 'submitting-job', 'done']
  const ci = order.indexOf(current)
  const ti = order.indexOf(target)
  if (current === 'error') {
    // show the step we were on as error, prior as done, later as pending
    return 'pending' // caller overrides for active step
  }
  if (ci > ti) return 'done'
  if (ci === ti) return 'active'
  return 'pending'
}

export default function App() {
  const [startFile, setStartFile] = useState<File | null>(null)
  const [startError, setStartError] = useState<string | null>(null)
  const [endFile, setEndFile] = useState<File | null>(null)
  const [endError, setEndError] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState<string | null>(null)

  const [step, setStep] = useState<Step>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [failedStep, setFailedStep] = useState<Step | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)

  const isSubmitting = step === 'creating-session' || step === 'uploading-files' || step === 'submitting-job'

  function validateEmail(value: string): string | null {
    if (!value.trim()) return 'Email is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address.'
    return null
  }

  function handleEmailBlur() {
    setEmailError(validateEmail(email))
  }

  const canSubmit =
    startFile !== null &&
    endFile !== null &&
    startError === null &&
    endError === null &&
    email.trim() !== '' &&
    validateEmail(email) === null &&
    !isSubmitting

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const ev = validateEmail(email)
    if (ev) { setEmailError(ev); return }
    if (!startFile || !endFile) return

    setErrorMessage(null)
    setFailedStep(null)
    setJobId(null)

    // Step 1: Create upload session
    setStep('creating-session')
    let session: Awaited<ReturnType<typeof createUploadSession>>
    try {
      session = await createUploadSession({
        email: email.trim(),
        startFile: { name: startFile.name, contentType: startFile.type, size: startFile.size },
        endFile: { name: endFile.name, contentType: endFile.type, size: endFile.size },
      })
    } catch (err) {
      console.error('createUploadSession failed:', err)
      setFailedStep('creating-session')
      setStep('error')
      setErrorMessage(err instanceof Error ? err.message : 'Failed to create upload session.')
      return
    }

    const { uploadId } = session

    // Step 2: Upload files directly to S3
    setStep('uploading-files')
    try {
      await Promise.all([
        uploadToS3(session.start.upload, startFile),
        uploadToS3(session.end.upload, endFile),
      ])
    } catch (err) {
      console.error('S3 upload failed:', err)
      setFailedStep('uploading-files')
      setStep('error')
      setErrorMessage(err instanceof Error ? err.message : 'Failed to upload files.')
      return
    }

    // Step 3: Submit job
    setStep('submitting-job')
    try {
      const job = await submitJob(email.trim(), uploadId)
      setJobId(job.jobId)
      setStep('done')
    } catch (err) {
      console.error('submitJob failed:', err)
      setFailedStep('submitting-job')
      setStep('error')
      setErrorMessage(err instanceof Error ? err.message : 'Failed to submit job.')
    }
  }

  function handleStartOver() {
    setStartFile(null)
    setStartError(null)
    setEndFile(null)
    setEndError(null)
    setEmail('')
    setEmailError(null)
    setStep('idle')
    setErrorMessage(null)
    setFailedStep(null)
    setJobId(null)
  }

  function getStepStatus(target: Step): 'pending' | 'active' | 'done' | 'error' {
    if (step === 'error' && failedStep === target) return 'error'
    if (step === 'error') {
      const order: Step[] = ['creating-session', 'uploading-files', 'submitting-job']
      const fi = failedStep ? order.indexOf(failedStep) : -1
      const ti = order.indexOf(target)
      if (ti < fi) return 'done'
      return 'pending'
    }
    return stepStatus(step, target)
  }

  const showStatus = step !== 'idle'

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Help generate in-between frames for your animation.</h1>
          <p className="mt-2 text-gray-500 text-sm">
            Powered by Google FILM AI: Frame Interpolation for Large Motion.
          </p>
          <p className="mt-2 text-gray-500 text-sm">
            Please upload the starting and ending keyframes.
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          {step === 'done' ? (
            /* Success state */
            <div className="flex flex-col items-center gap-6 text-center py-4">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Job Queued!</h2>
                <p className="mt-1 text-sm text-gray-500">Your interpolation job has been submitted successfully.</p>
              </div>
              <div className="w-full rounded-xl bg-gray-50 border border-gray-200 px-5 py-4">
                <p className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-1">Job ID</p>
                <p className="font-mono text-base font-semibold text-indigo-700 break-all">{jobId}</p>
              </div>
              <p className="text-sm text-gray-400">Results will be sent to <span className="text-gray-600 font-medium">{email}</span>.</p>
              <button
                onClick={handleStartOver}
                className="mt-2 rounded-lg bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors"
              >
                Start Over
              </button>
            </div>
          ) : (
            /* Form */
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
              {/* File inputs */}
              <div className="flex flex-col gap-4">
                <FileInput
                  label="Start Frame *"
                  file={startFile}
                  onChange={(f, err) => { setStartFile(f); setStartError(err) }}
                  disabled={isSubmitting}
                />
                {startError && <p className="text-xs text-red-500 -mt-2 ml-1">{startError}</p>}

                <FileInput
                  label="End Frame *"
                  file={endFile}
                  onChange={(f, err) => { setEndFile(f); setEndError(err) }}
                  disabled={isSubmitting}
                />
                {endError && <p className="text-xs text-red-500 -mt-2 ml-1">{endError}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(validateEmail(e.target.value)) }}
                  onBlur={handleEmailBlur}
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className={`rounded-lg border px-3 py-2.5 text-sm outline-none transition-colors focus:ring-2 focus:ring-indigo-300 disabled:bg-gray-50 disabled:cursor-not-allowed ${
                    emailError ? 'border-red-400 focus:ring-red-200' : 'border-gray-300 focus:border-indigo-400'
                  }`}
                />
                {emailError && <p className="text-xs text-red-500 ml-1">{emailError}</p>}
              </div>

              {/* Status steps */}
              {showStatus && (
                <div className="rounded-xl bg-gray-50 border border-gray-100 px-5 py-4 flex flex-col gap-3">
                  <StatusStep label="Creating upload session" status={getStepStatus('creating-session')} />
                  <StatusStep label="Uploading files" status={getStepStatus('uploading-files')} />
                  <StatusStep label="Submitting job" status={getStepStatus('submitting-job')} />
                </div>
              )}

              {/* Error message */}
              {step === 'error' && errorMessage && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-3">
                  <svg className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <div>
                    <p className="text-sm font-medium text-red-700">Something went wrong</p>
                    <p className="text-xs text-red-600 mt-0.5">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={!canSubmit}
                className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 disabled:bg-indigo-300 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Processing…' : step === 'error' ? 'Retry' : 'Submit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

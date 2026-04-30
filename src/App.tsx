import { useState, useEffect } from 'react'
import { FileInput } from './components/FileInput'
import { StatusStep } from './components/StatusStep'
import { StatsBar } from './components/StatsBar'
import { createUploadSession, uploadToS3 } from './api/uploads'
import { submitJob } from './api/jobs'
import { loadStats, recordLocalSubmission } from './api/stats'
import type { StatsResponse } from './types/api'

type Step = 'idle' | 'creating-session' | 'uploading-files' | 'submitting-job' | 'done' | 'error'

function stepStatus(current: Step, target: Step) {
  const order: Step[] = ['idle', 'creating-session', 'uploading-files', 'submitting-job', 'done']
  const ci = order.indexOf(current)
  const ti = order.indexOf(target)
  if (current === 'error') {
    return 'pending'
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

  const [theme, setTheme] = useState<'simple' | 'dark'>('simple')
  const [stats, setStats] = useState<StatsResponse | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    loadStats().then(setStats)
  }, [])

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

    setStep('submitting-job')
    try {
      const job = await submitJob(email.trim(), uploadId)
      setJobId(job.jobId)
      setStep('done')
      recordLocalSubmission()
      setStats(prev => prev ? { ...prev, submissions: prev.submissions + 1 } : null)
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
    <div className="page">
      <button
        className="theme-toggle"
        onClick={() => setTheme(t => t === 'simple' ? 'dark' : 'simple')}
        aria-label="Toggle theme"
      >
        {theme === 'simple' ? (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
        ) : (
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
          </svg>
        )}
      </button>
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          {stats && <StatsBar visits={stats.visits} submissions={stats.submissions} />}
          <h1 className="heading">Help generate in-between frames for your animation.</h1>
          <p className="description">Powered by Google FILM AI: Frame Interpolation for Large Motion.</p>
          <p className="description">Please upload the starting and ending keyframes.</p>
        </div>

        {/* Card */}
        <div className="card">
          {step === 'done' ? (
            /* Success state */
            <div className="flex flex-col items-center gap-6 text-center py-4">
              <div className="success-icon-ring">
                <svg className="success-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div>
                <h2 className="subheading">Job Queued!</h2>
                <p className="mt-1 text-body">Your interpolation job has been submitted successfully.</p>
              </div>
              <div className="job-id-box">
                <p className="job-id-label">Job ID</p>
                <p className="job-id-value">{jobId}</p>
              </div>
              <p className="text-muted">
                Results will be sent to <span className="success-email">{email}</span>.
              </p>
              <button onClick={handleStartOver} className="btn-primary-sm mt-2">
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
                {startError && <p className="field-error -mt-2 ml-1">{startError}</p>}

                <FileInput
                  label="End Frame *"
                  file={endFile}
                  onChange={(f, err) => { setEndFile(f); setEndError(err) }}
                  disabled={isSubmitting}
                />
                {endError && <p className="field-error -mt-2 ml-1">{endError}</p>}
              </div>

              {/* Email */}
              <div className="flex flex-col gap-1">
                <label htmlFor="email" className="field-label">Email Address *</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); if (emailError) setEmailError(validateEmail(e.target.value)) }}
                  onBlur={handleEmailBlur}
                  placeholder="you@example.com"
                  disabled={isSubmitting}
                  className={`input-field ${emailError ? 'input-field--error' : ''}`}
                />
                {emailError && <p className="field-error ml-1">{emailError}</p>}
              </div>

              {/* Status steps */}
              {showStatus && (
                <div className="status-panel">
                  <StatusStep label="Creating upload session" status={getStepStatus('creating-session')} />
                  <StatusStep label="Uploading files"         status={getStepStatus('uploading-files')} />
                  <StatusStep label="Submitting job"          status={getStepStatus('submitting-job')} />
                </div>
              )}

              {/* Error banner */}
              {step === 'error' && errorMessage && (
                <div className="error-banner">
                  <svg className="error-banner-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                  </svg>
                  <div>
                    <p className="error-banner-title">Something went wrong</p>
                    <p className="error-banner-body">{errorMessage}</p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button type="submit" disabled={!canSubmit} className="btn-primary w-full">
                {isSubmitting ? 'Processing…' : step === 'error' ? 'Retry' : 'Submit'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

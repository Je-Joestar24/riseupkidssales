import { useCallback, useEffect, useRef, useState } from 'react'
import { experienceLanguage, submitEmail } from '../utils/experienceAccess.js'
import { loadFreeResourceList, openWithStoredToken, rememberingStorage } from '../utils/freeResourceAccess.js'
import { listFreeResources, openFreeResource } from '../services/freeResourceService.js'
import { verifyExperienceEmail } from '../services/experienceService.js'

/** localStorage can throw just by being touched (blocked cookies, some private modes). */
function getStorage() {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/**
 * The public cards. Reads as 'loading' on the server and on the first browser render (so they match).
 * The result is stored with the language it was for, so switching language goes back to 'loading' by itself.
 */
export function useFreeResourceList(language) {
  const [attempt, setAttempt] = useState(0)
  const key = `${language}|${attempt}`
  const [result, setResult] = useState({ key: null })

  useEffect(() => {
    let cancelled = false
    loadFreeResourceList({ language, list: listFreeResources }).then((outcome) => {
      if (!cancelled) setResult({ key: `${language}|${attempt}`, ...outcome })
    })
    return () => {
      cancelled = true
    }
  }, [language, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  const current = result.key === key ? result : { status: 'loading' }
  return { status: current.status, items: current.items || [], retry }
}

/**
 * One experience. 'checking' until the browser knows whether this device already has the pass; then 'locked'
 * (ask for the email), 'open', 'notFound' or 'error'.
 */
export function useFreeResource(uuid, language) {
  const [attempt, setAttempt] = useState(0)
  const key = `${uuid}|${language}|${attempt}`
  const [result, setResult] = useState({ key: null })
  const [form, setForm] = useState({ submitting: false, error: null })
  const storage = useRef(null)

  const getPass = () => {
    storage.current = storage.current || rememberingStorage(getStorage())
    return storage.current
  }

  useEffect(() => {
    let cancelled = false
    openWithStoredToken({ storage: getPass(), language, uuid, open: openFreeResource }).then((outcome) => {
      if (!cancelled) setResult({ key: `${uuid}|${language}|${attempt}`, ...outcome })
    })
    return () => {
      cancelled = true
    }
  }, [uuid, language, attempt])

  const submit = useCallback(
    async (email) => {
      setForm({ submitting: true, error: null })
      const outcome = await submitEmail({
        email,
        storage: getPass(),
        language: experienceLanguage(language),
        verify: verifyExperienceEmail,
      })
      setForm({ submitting: false, error: outcome.error || null })
      // Passed: open what was asked for.
      if (outcome.status === 'unlocked') setAttempt((value) => value + 1)
    },
    [language]
  )

  const retry = useCallback(() => setAttempt((value) => value + 1), [])
  const current = result.key === key ? result : { status: 'checking' }
  return { status: current.status, item: current.item || null, submitting: form.submitting, error: form.error, submit, retry }
}

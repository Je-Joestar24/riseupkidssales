/**
 * Free Resources page — small pure helpers (storage and the network are passed in, so all of it can be tested
 * without a browser). The "pass" is the same device token as the free Smoothie page: one email check opens
 * everything free.
 */
import { clearStoredToken, readStoredToken } from './experienceAccess.js'

export const RESOURCES_PATH = '/recursos'
/** The built-in free activity (the Smoothie), whose videos come from the server's settings. */
export const FEATURED_PATH = '/experiencia'
/** The one built page the host serves for every /recursos/<id> (an id is not known when the site is built). */
export const ITEM_SHELL_PATH = '/recursos/atividade'

export const resourcePath = (uuid) => `${RESOURCES_PATH}/${encodeURIComponent(uuid)}`

export const isResourceItemPath = (pathname) => /^\/recursos\/[^/]+\/?$/.test(String(pathname || ''))

/** A picture or file address that is safe to put on the page: https, or a path on our own site. */
export function safeAssetUrl(value) {
  if (typeof value !== 'string' || !value) return ''
  if (value.startsWith('/') && !value.startsWith('//')) return value
  try {
    return new URL(value).protocol === 'https:' ? value : ''
  } catch {
    return ''
  }
}

/** Resolves to `{ status: 'ready', items }` or `{ status: 'error' }` — never throws. */
export async function loadFreeResourceList({ language, list }) {
  try {
    const result = await list(language)
    if (result?.success && Array.isArray(result.data)) return { status: 'ready', items: result.data }
    return { status: 'error' }
  } catch {
    return { status: 'error' }
  }
}

/**
 * Opens one experience with the token this device holds. Resolves to one of — never throws:
 *   { status: 'open', item }     — here it is
 *   { status: 'locked' }         — no pass (or no longer valid): ask for the email
 *   { status: 'notFound' }       — it is not (or no longer) free
 *   { status: 'error' }          — could not load; the pass is kept so a retry can work
 */
export async function openWithStoredToken({ storage, language, uuid, open }) {
  const token = readStoredToken(storage, language)
  if (!token) return { status: 'locked' }

  try {
    const result = await open(uuid, token, language)
    if (result?.success && Array.isArray(result.data?.videos)) return { status: 'open', item: result.data }
    return { status: 'error' }
  } catch (error) {
    const status = error?.response?.status
    if (status === 403 && error?.response?.data?.code === 'EXPERIENCE_TOKEN_INVALID') {
      clearStoredToken(storage, language)
      return { status: 'locked' }
    }
    if (status === 404) return { status: 'notFound' }
    return { status: 'error' }
  }
}

/**
 * Storage that also keeps what it was given for the rest of the visit. Where the browser blocks saving (some
 * private modes), a parent who just passed the email check can still open the activity.
 */
export function rememberingStorage(real) {
  const kept = new Map()
  return {
    getItem(key) {
      if (kept.has(key)) return kept.get(key)
      return real?.getItem(key) ?? null
    },
    setItem(key, value) {
      kept.set(key, value)
      try {
        real?.setItem(key, value)
      } catch {
        // kept for this visit only
      }
    },
    removeItem(key) {
      kept.delete(key)
      try {
        real?.removeItem(key)
      } catch {
        // nothing to remove
      }
    },
  }
}

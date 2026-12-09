/**
 * WhatsApp number check for the forms (parent invitation and schools). It runs in the browser so the person sees a
 * mistake right away, and the server checks the same thing again (backend/utils/whatsappNumber.js) before saving.
 *
 * It needs no text-message code: it checks that the number is a real number in the country its country code names
 * (right length, an area code / prefix that exists there) and writes it in one standard form (E.164, +5511987654321).
 * It cannot tell whether the number actually has WhatsApp.
 *
 * A number typed without "+" is read in the country the page language suggests (pt -> Brazil, en -> United States).
 * Spanish has no single country, so a Spanish-page number needs its "+" country code, or it is read as an
 * international number that only forgot the "+" (e.g. 34612345678).
 *
 * The phone-number data (about 80 KB) is loaded the first time it is needed, not with the page.
 */
const DEFAULT_COUNTRY_BY_LANGUAGE = { pt: 'BR', en: 'US' }

let libraryPromise
const loadLibrary = () => {
  if (!libraryPromise) libraryPromise = import('libphonenumber-js/min')
  return libraryPromise
}

const reasonFor = (lib, text, defaultCountry) => {
  const length = lib.validatePhoneNumberLength(text, defaultCountry)
  if (length === 'INVALID_COUNTRY') return 'invalid_country_code'
  if (length === 'TOO_SHORT') return 'too_short'
  if (length === 'TOO_LONG') return 'too_long'
  return 'invalid_number'
}

const fail = (reason) => ({ valid: false, e164: null, reason })
const ok = (parsed) => ({ valid: true, e164: parsed.number, reason: null })

/**
 * @param {string} raw - what the person typed
 * @param {string} language - pt | en | es
 * @returns {Promise<{ valid: boolean, e164: string|null, reason: string|null }>}
 *   reason is one of: empty, missing_country_code, invalid_country_code, too_short, too_long, invalid_number
 */
export async function checkWhatsAppNumber(raw, language) {
  if (typeof raw !== 'string' || !raw.trim()) return fail('empty')

  let text = raw.trim()
  if (/^00[1-9]/.test(text)) text = `+${text.slice(2)}`
  if (/[A-Za-z]/.test(text)) return fail('invalid_number')

  const lib = await loadLibrary()
  const defaultCountry = DEFAULT_COUNTRY_BY_LANGUAGE[String(language || '').trim().toLowerCase()]

  if (text.startsWith('+')) {
    const parsed = lib.parsePhoneNumberFromString(text)
    return parsed && parsed.isValid() ? ok(parsed) : fail(reasonFor(lib, text))
  }

  if (defaultCountry) {
    const local = lib.parsePhoneNumberFromString(text, defaultCountry)
    if (local && local.isValid()) return ok(local)
  }
  const digits = text.replace(/\D/g, '')
  if (digits.length >= 8) {
    const international = lib.parsePhoneNumberFromString(`+${digits}`)
    if (international && international.isValid()) return ok(international)
  }

  return fail(defaultCountry ? reasonFor(lib, text, defaultCountry) : 'missing_country_code')
}

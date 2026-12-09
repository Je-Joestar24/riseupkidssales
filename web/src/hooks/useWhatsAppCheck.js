import { useCallback, useState } from 'react'
import { useTranslation } from './useTranslation.js'
import { checkWhatsAppNumber } from '../utils/whatsappNumber.js'

/**
 * State for a WhatsApp field: runs the number check (see utils/whatsappNumber.js) and keeps the reason it failed, so
 * the form can show the message in the page language under the field.
 */
export function useWhatsAppCheck() {
  const { t, language } = useTranslation()
  const [reason, setReason] = useState(null)

  /** Check a typed number, remember why it failed (or clear the error), and return the result. */
  const check = useCallback(
    async (value) => {
      const result = await checkWhatsAppNumber(value, language)
      setReason(result.valid ? null : result.reason)
      return result
    },
    [language],
  )

  const clear = useCallback(() => setReason(null), [])

  return {
    check,
    clear,
    /** Show a reason the server gave (the browser check is a little looser than the server's). */
    showReason: setReason,
    hasError: Boolean(reason),
    message: reason ? t(`whatsappCheck.${reason}`) : '',
  }
}

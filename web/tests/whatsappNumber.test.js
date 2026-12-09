import { describe, it, expect } from 'vitest'
import { checkWhatsAppNumber } from '../src/utils/whatsappNumber.js'
import { translations } from '../src/i18n/translations.js'

describe('checkWhatsAppNumber', () => {
  it('refuses the number WhatsApp said was not on WhatsApp (+1 298 is not an existing US area code)', async () => {
    const result = await checkWhatsAppNumber('+12982322732', 'en')

    expect(result.valid).toBe(false)
    expect(result.e164).toBeNull()
    expect(result.reason).toBe('invalid_number')
  })

  it.each([
    ['+55 11 98765-4321', 'pt', '+5511987654321'],
    ['+1 415 555 2671', 'en', '+14155552671'],
    ['+34 612 345 678', 'es', '+34612345678'],
    ['  +55 (11) 98765-4321  ', 'en', '+5511987654321'],
  ])('accepts %s and writes it as %s', async (typed, language, e164) => {
    const result = await checkWhatsAppNumber(typed, language)

    expect(result).toEqual({ valid: true, e164, reason: null })
  })

  it('reads a number without "+" in the country the page language suggests', async () => {
    expect((await checkWhatsAppNumber('11 98765-4321', 'pt')).e164).toBe('+5511987654321')
    expect((await checkWhatsAppNumber('(415) 555-2671', 'en')).e164).toBe('+14155552671')
  })

  it('reads a number that only forgot its "+", and a leading 00', async () => {
    expect((await checkWhatsAppNumber('5511987654321', 'pt')).e164).toBe('+5511987654321')
    expect((await checkWhatsAppNumber('34612345678', 'es')).e164).toBe('+34612345678')
    expect((await checkWhatsAppNumber('0055 11 98765-4321', 'en')).e164).toBe('+5511987654321')
  })

  it('asks for the country code on a Spanish page when it is missing', async () => {
    const result = await checkWhatsAppNumber('55 1234 5678', 'es')

    expect(result).toEqual({ valid: false, e164: null, reason: 'missing_country_code' })
  })

  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['abc', 'invalid_number'],
    ['+55 11 9876', 'too_short'],
    ['+55 11 98765-4321 0000000', 'too_long'],
    ['+999 123 456 789', 'invalid_country_code'],
    ['+1 555 123 4567', 'invalid_number'],
  ])('refuses %p with the reason %s', async (typed, reason) => {
    const result = await checkWhatsAppNumber(typed, 'en')

    expect(result.valid).toBe(false)
    expect(result.reason).toBe(reason)
  })

  it('has a message in every language for every reason it can give', () => {
    const reasons = ['empty', 'missing_country_code', 'invalid_country_code', 'too_short', 'too_long', 'invalid_number']

    for (const language of ['en', 'es', 'pt']) {
      for (const reason of reasons) {
        const message = translations[language].whatsappCheck[reason]
        expect(typeof message, `${language}.whatsappCheck.${reason}`).toBe('string')
        expect(message.length).toBeGreaterThan(10)
      }
    }
  })
})

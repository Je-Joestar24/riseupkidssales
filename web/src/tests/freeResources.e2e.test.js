// @vitest-environment jsdom
import { createElement as h } from 'react'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { ThemeProvider } from '@mui/material/styles'
import { Provider } from 'react-redux'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AxiosError } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import api from '../axios/index.js'
import { AppRouteSwitch } from '../app/router/AppRouteSwitch.jsx'
import { theme } from '../config/theme.js'
import { createAppStore } from '../store/index.js'
import { resolveLanguageFromSearch } from '../utils/salesLanguage.js'

/**
 * The Free Resources journey in a browser DOM: the real routes, pages, hooks, storage and services.
 * Only the network (answering as the backend does, see backend/tests/freeResource.e2e.test.js) and the
 * bot check are stand-ins.
 */
vi.mock('../services/recaptchaService.js', () => ({ executeRecaptcha: vi.fn(async () => 'captcha-token') }))

const BUNNY = 'https://player.mediadelivery.net/embed/660084'
const COLOURS = '11111111-1111-4111-8111-111111111111'
const ANIMALS = '22222222-2222-4222-8222-222222222222'
const SUBSCRIBER = 'mae@exemplo.com'

let server
let calls

function freshServer() {
  return {
    down: new Set(),
    tokens: new Set(),
    items: [
      {
        uuid: COLOURS,
        title: 'Cores em casa',
        description: 'Aprendam as cores juntos.',
        coverImage: 'https://cdn.example.com/colours.jpg',
        videos: [
          { id: 'v1', title: 'Vermelho', embedUrl: `${BUNNY}/red`, position: 1 },
          { id: 'v2', title: 'Azul', embedUrl: `${BUNNY}/blue`, position: 2 },
        ],
        printable: { image: null, kind: 'file', url: 'https://cdn.example.com/colours.pdf', fileName: 'colours.pdf', button: 'Imprimir cartões' },
      },
      {
        uuid: ANIMALS,
        title: 'Animais',
        description: '',
        coverImage: null,
        videos: [{ id: 'v3', title: 'Gato', embedUrl: `${BUNNY}/cat`, position: 1 }],
        printable: null,
      },
    ],
  }
}

function answer(config, status, data) {
  const response = { data, status, statusText: String(status), headers: {}, config }
  if (status < 300) return response
  throw new AxiosError(`HTTP ${status}`, 'ERR_BAD_RESPONSE', config, null, response)
}

async function fakeBackend(config) {
  const url = config.url
  const body = config.data ? JSON.parse(config.data) : null
  calls.push({ method: config.method, url, params: config.params, body })
  if (server.down.has(url)) return answer(config, 500, { success: false })

  if (config.method === 'get' && url === '/free-resources') {
    return answer(config, 200, {
      success: true,
      data: server.items.map(({ uuid, title, description, coverImage, videos }) => ({
        uuid,
        title,
        description,
        coverImage,
        videoCount: videos.length,
      })),
    })
  }
  if (url === '/experience/verify') {
    if (body.email !== SUBSCRIBER) return answer(config, 403, { code: 'EXPERIENCE_ACCESS_DENIED' })
    const token = `pass-${body.language}`
    server.tokens.add(token)
    return answer(config, 200, { success: true, data: { token, videos: [`${BUNNY}/smoothie`] } })
  }
  if (url === '/experience/session') {
    if (!server.tokens.has(body.token)) return answer(config, 403, { code: 'EXPERIENCE_TOKEN_INVALID' })
    return answer(config, 200, { success: true, data: { videos: [`${BUNNY}/smoothie`] } })
  }
  const match = url.match(/^\/free-resources\/(.+)$/)
  if (match) {
    if (!server.tokens.has(body.token)) return answer(config, 403, { code: 'EXPERIENCE_TOKEN_INVALID' })
    const item = server.items.find((entry) => entry.uuid === match[1])
    if (!item) return answer(config, 404, { code: 'EXPERIENCE_NOT_FOUND' })
    return answer(config, 200, { success: true, data: item })
  }
  return answer(config, 404, {})
}

let where
function Probe() {
  where = useLocation()
  return null
}

function visit(address) {
  const search = address.includes('?') ? address.slice(address.indexOf('?')) : ''
  const store = createAppStore({ language: { current: resolveLanguageFromSearch(search) } })
  return render(
    h(
      Provider,
      { store },
      h(
        ThemeProvider,
        { theme },
        h(MemoryRouter, { initialEntries: [address] }, h(AppRouteSwitch), h(Probe))
      )
    )
  )
}

const frames = () => [...document.querySelectorAll('iframe')].map((frame) => frame.getAttribute('src').split('?')[0])
const link = (name) => screen.getByRole('link', { name })
const main = () => screen.getByRole('main')
const called = (url) => calls.filter((call) => call.url === url)

async function enterEmail(email) {
  const field = await screen.findByRole('textbox')
  fireEvent.change(field, { target: { value: email } })
  await act(async () => {
    fireEvent.submit(field.closest('form'))
  })
}

const originalAdapter = api.defaults.adapter

beforeEach(() => {
  server = freshServer()
  calls = []
  api.defaults.adapter = fakeBackend
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.scrollTo = () => {}
})

afterEach(() => {
  cleanup()
  api.defaults.adapter = originalAdapter
  vi.restoreAllMocks()
})

describe('the Free Resources page', () => {
  it('shows the Smoothie first, then the free experiences, with no video before the email check', async () => {
    visit('/recursos')

    expect(screen.getByRole('heading', { level: 1, name: 'Recursos Gratuitos' })).toBeTruthy()
    expect(link(/Quero a atividade grátis/).getAttribute('href')).toBe('/experiencia?lang=pt')

    const colours = await screen.findByRole('link', { name: /Cores em casa/ })
    expect(colours.getAttribute('href')).toBe(`/recursos/${COLOURS}?lang=pt`)
    expect(within(colours).getByText('2 vídeos')).toBeTruthy()
    expect(within(link(/Animais/)).getByText('1 vídeo')).toBeTruthy()
    expect(frames()).toEqual([])
    expect(window.localStorage.length).toBe(0)
  })

  it.each([
    ['es', 'Quiero la actividad gratis', 'Actividades para hacer en casa'],
    ['en', 'I want the free activity', 'Activities to do at home'],
  ])('is in %s when the address says so, and asks the server for that language', async (lang, button, heading) => {
    visit(`/recursos?lang=${lang}`)

    expect(screen.getByRole('heading', { name: heading })).toBeTruthy()
    expect(link(new RegExp(button)).getAttribute('href')).toBe(`/experiencia?lang=${lang}`)
    const card = await screen.findByRole('link', { name: /Cores em casa/ })
    expect(card.getAttribute('href')).toBe(`/recursos/${COLOURS}?lang=${lang}`)
    expect(called('/free-resources').at(-1).params).toEqual({ lang })
  })

  it('switching language reloads the cards in that language and stays on the page', async () => {
    visit('/recursos')
    await screen.findByRole('link', { name: /Cores em casa/ })

    fireEvent.click(screen.getByRole('button', { name: 'Switch language to ES' }))

    await waitFor(() => expect(called('/free-resources').at(-1).params).toEqual({ lang: 'es' }))
    expect(where.pathname).toBe('/recursos')
    expect(await screen.findByRole('link', { name: /Cores em casa/ })).toBeTruthy()
  })

  it('with nothing added yet, still offers the Smoothie and says videos are coming', async () => {
    server.items = []
    visit('/recursos')

    expect(await screen.findAllByText('Vídeo em breve')).toHaveLength(3)
    expect(link(/Quero a atividade grátis/)).toBeTruthy()
  })

  it('if the list cannot be loaded, the Smoothie stays and trying again works', async () => {
    server.down.add('/free-resources')
    visit('/recursos')

    expect(await screen.findByText('Não foi possível carregar os vídeos agora.')).toBeTruthy()
    expect(link(/Quero a atividade grátis/)).toBeTruthy()

    server.down.clear()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('link', { name: /Cores em casa/ })).toBeTruthy()
  })

  it('old /videos links land here, in the same language', async () => {
    visit('/videos?lang=es')

    await waitFor(() => expect(where.pathname).toBe('/recursos'))
    expect(where.search).toBe('?lang=es')
    expect(screen.getByRole('heading', { level: 1, name: 'Recursos Gratuitos' })).toBeTruthy()
  })

  it.each(['/', '/parents', '/schools'])('is only reached by its link: nothing on %s points to it', async (path) => {
    visit(path)

    const hrefs = screen.getAllByRole('link').map((entry) => entry.getAttribute('href') || '')
    expect(hrefs.filter((href) => href.startsWith('/recursos'))).toEqual([])
  })
})

describe('someone who came by the link stays on the free pages', () => {
  const addresses = ['/recursos', `/recursos/${COLOURS}`, '/experiencia']

  it.each(addresses)('%s has the header with the languages, and nothing leading home', async (address) => {
    visit(address)

    const header = screen.getByRole('banner')
    for (const code of ['PT', 'EN', 'ES']) {
      expect(within(header).getByRole('button', { name: `Switch language to ${code}` })).toBeTruthy()
    }
    expect(within(header).getByRole('img', { name: /Rise Up Kids/ })).toBeTruthy()
    expect(within(header).queryByRole('link')).toBeNull()
    expect(screen.queryByRole('link', { name: 'Go to homepage' })).toBeNull()
  })

  it.each(addresses.slice(1))('%s keeps the room above the page beige when the header shrinks', async (address) => {
    visit(address)

    const space = screen.getByRole('banner').previousElementSibling
    expect(getComputedStyle(space).backgroundColor).toBe('rgb(244, 237, 216)')
  })

  it.each([
    ['ES', 'es'],
    ['EN', 'en'],
  ])('the Smoothie page switches to %s on the same address', async (code, lang) => {
    visit('/experiencia')
    await screen.findByRole('textbox')
    const before = screen.getByRole('heading', { level: 2 }).textContent

    fireEvent.click(screen.getByRole('button', { name: `Switch language to ${code}` }))

    await waitFor(() => expect(where.search).toBe(`?lang=${lang}`))
    expect(where.pathname).toBe('/experiencia')
    await waitFor(() => expect(screen.getByRole('heading', { level: 2 }).textContent).not.toBe(before))
  })

  it('switching language keeps the way back from the Smoothie to the list', async () => {
    visit('/recursos')
    fireEvent.click(link(/Quero a atividade grátis/))
    await screen.findByRole('textbox')

    fireEvent.click(screen.getByRole('button', { name: 'Switch language to ES' }))

    await waitFor(() => expect(where.search).toBe('?lang=es'))
    expect(link(/Recursos Gratuitos/).getAttribute('href')).toBe('/recursos?lang=es')
  })

  it('the rest of the site keeps its logo link and home button', async () => {
    visit('/schools')

    expect(within(screen.getByRole('banner')).getByRole('link', { name: 'Go to homepage' })).toBeTruthy()
    expect(screen.getAllByRole('link', { name: 'Go to homepage' })).toHaveLength(2)
  })
})

describe('opening an experience', () => {
  it('asks a new visitor for the email, offers sign-up if unknown, then shows what they clicked', async () => {
    visit('/recursos')
    fireEvent.click(await screen.findByRole('link', { name: /Cores em casa/ }))

    // Nothing of the experience yet, and nothing was requested without a pass
    await screen.findByRole('textbox')
    expect(frames()).toEqual([])
    expect(called(`/free-resources/${COLOURS}`)).toHaveLength(0)

    await enterEmail('someone@else.com')
    expect(await screen.findByText('Ainda não se cadastrou?')).toBeTruthy()
    expect(link('Quero a experiência').getAttribute('href')).toBe('/free')
    expect(frames()).toEqual([])

    await enterEmail(SUBSCRIBER)
    expect(await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })).toBeTruthy()
    expect(where.pathname).toBe(`/recursos/${COLOURS}`)
    expect(frames()).toEqual([`${BUNNY}/red`, `${BUNNY}/blue`])
    expect(within(main()).getByRole('heading', { name: /Vermelho/ })).toBeTruthy()
    expect(link('Imprimir cartões').getAttribute('href')).toBe('https://cdn.example.com/colours.pdf')
    expect(link('Participe da Rise Up Kids').getAttribute('href')).toBe('/parents?lang=pt')
    expect(document.title).toBe('Cores em casa | Rise Up Kids')
  })

  it('opens a direct link straight away on a device that already passed', async () => {
    server.tokens.add('pass-pt')
    window.localStorage.setItem('ruk_experience_token_pt', 'pass-pt')

    visit(`/recursos/${ANIMALS}`)

    expect(await screen.findByRole('heading', { level: 1, name: 'Animais' })).toBeTruthy()
    expect(frames()).toEqual([`${BUNNY}/cat`])
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(called('/experience/verify')).toHaveLength(0)
    expect(screen.queryByRole('link', { name: /Imprimir/ })).toBeNull()
  })

  it('one email check opens the other experiences and the Smoothie', async () => {
    visit(`/recursos/${COLOURS}`)
    await enterEmail(SUBSCRIBER)
    await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })

    fireEvent.click(within(main()).getByRole('link', { name: /Recursos Gratuitos/ }))
    fireEvent.click(await screen.findByRole('link', { name: /Animais/ }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Animais' })).toBeTruthy()

    fireEvent.click(within(main()).getByRole('link', { name: /Recursos Gratuitos/ }))
    fireEvent.click(link(/Quero a atividade grátis/))
    await waitFor(() => expect(frames()).toEqual([`${BUNNY}/smoothie`]))
    expect(called('/experience/verify')).toHaveLength(1)
  })

  it('a pass earned on the Smoothie page works here too', async () => {
    visit('/experiencia')
    await enterEmail(SUBSCRIBER)
    await waitFor(() => expect(frames()).toEqual([`${BUNNY}/smoothie`]))
    cleanup()

    visit(`/recursos/${COLOURS}`)
    expect(await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })).toBeTruthy()
    expect(called('/experience/verify')).toHaveLength(1)
  })

  it('the English page accepts the Portuguese pass and asks for English text', async () => {
    server.tokens.add('pass-pt')
    window.localStorage.setItem('ruk_experience_token_pt', 'pass-pt')

    visit(`/recursos/${COLOURS}?lang=en`)

    await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })
    expect(called(`/free-resources/${COLOURS}`)[0].body).toEqual({ token: 'pass-pt', language: 'en' })
  })

  it('an expired pass asks for the email again and is forgotten', async () => {
    window.localStorage.setItem('ruk_experience_token_pt', 'expired')

    visit(`/recursos/${COLOURS}`)

    expect(await screen.findByRole('textbox')).toBeTruthy()
    expect(window.localStorage.getItem('ruk_experience_token_pt')).toBeNull()
    expect(frames()).toEqual([])
  })

  it('one that was switched off says so, with a way back', async () => {
    server.tokens.add('pass-pt')
    window.localStorage.setItem('ruk_experience_token_pt', 'pass-pt')
    server.items = server.items.slice(1)

    visit(`/recursos/${COLOURS}`)

    expect(await screen.findByText('Esta atividade não está mais disponível.')).toBeTruthy()
    expect(within(main()).getByRole('link', { name: /Recursos Gratuitos/ }).getAttribute('href')).toBe('/recursos?lang=pt')
    expect(window.localStorage.getItem('ruk_experience_token_pt')).toBe('pass-pt')
  })

  it('a server problem keeps the pass, and trying again opens it', async () => {
    server.tokens.add('pass-pt')
    window.localStorage.setItem('ruk_experience_token_pt', 'pass-pt')
    server.down.add(`/free-resources/${COLOURS}`)

    visit(`/recursos/${COLOURS}`)
    expect(await screen.findByText('Não foi possível carregar a atividade agora.')).toBeTruthy()
    expect(window.localStorage.getItem('ruk_experience_token_pt')).toBe('pass-pt')

    server.down.clear()
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })).toBeTruthy()
  })

  it('still opens where the browser refuses to save anything', async () => {
    vi.spyOn(Object.getPrototypeOf(window.localStorage), 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })

    visit(`/recursos/${COLOURS}`)
    await enterEmail(SUBSCRIBER)

    expect(await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })).toBeTruthy()
  })

  it('frames only Bunny players and links only safe file addresses', async () => {
    server.tokens.add('pass-pt')
    window.localStorage.setItem('ruk_experience_token_pt', 'pass-pt')
    server.items[0].videos[0].embedUrl = 'https://evil.example.com/embed/x'
    server.items[0].printable.url = 'javascript:alert(1)'

    visit(`/recursos/${COLOURS}`)
    await screen.findByRole('heading', { level: 1, name: 'Cores em casa' })

    expect(frames()).toEqual([`${BUNNY}/blue`])
    expect(screen.queryByRole('link', { name: 'Imprimir cartões' })).toBeNull()
  })

  it('is kept out of search results, and the Smoothie shows a way back only to people who came from the list', async () => {
    visit(`/recursos/${COLOURS}`)
    await screen.findByRole('textbox')
    expect(document.querySelector('meta[name="robots"]').getAttribute('content')).toContain('noindex')
    cleanup()
    expect(document.querySelector('meta[name="robots"]')).toBeNull()

    visit('/experiencia')
    await screen.findByRole('textbox')
    expect(screen.queryByRole('link', { name: /Recursos Gratuitos/ })).toBeNull()
    cleanup()

    visit('/recursos')
    fireEvent.click(link(/Quero a atividade grátis/))
    await screen.findByRole('textbox')
    expect(link(/Recursos Gratuitos/).getAttribute('href')).toBe('/recursos?lang=pt')
  })
})

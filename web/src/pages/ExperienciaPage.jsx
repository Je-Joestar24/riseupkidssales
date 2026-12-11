import { useLocation } from 'react-router-dom'
import '@fontsource/nunito/400.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import '../components/experience/experience.css'
import NavHeaders from '../components/common/NavHeaders.jsx'
import { EXPERIENCE_CREAM } from '../config/constants.js'
import BackToResourcesButton from '../components/resources/BackToResourcesButton.jsx'
import ExperienceGate from '../components/experience/ExperienceGate.jsx'
import ExperienceContent from '../components/experience/ExperienceContent.jsx'
import { useTranslation } from '../hooks/useTranslation.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useNoIndex } from '../hooks/useNoIndex.js'
import { useHtmlLang } from '../hooks/useHtmlLang.js'
import { useExperienceAccess } from '../hooks/useExperienceAccess.js'
import { pickJoinUrl, pickSignupUrl } from '../utils/experienceAccess.js'
import {
  EXPERIENCE_JOIN_URL,
  EXPERIENCE_RECIPE_URL,
  EXPERIENCE_SIGNUP_URL_ES,
  EXPERIENCE_SIGNUP_URL_PT,
} from '../constants/env.js'

/**
 * Free Smoothie Experience (/experiencia, ?lang=es for Spanish). Hidden on purpose: not in any menu,
 * noindex, not in the sitemap. The videos are not part of this page's code — they are returned by
 * the server only after the visitor's email is confirmed as a freebie subscriber.
 */
export default function ExperienciaPage() {
  const { t, language } = useTranslation()
  useDocumentTitle(t('experiencia.pageTitle'))
  useHtmlLang(language)
  useNoIndex()
  // Only for someone who came from the Free Resources page; a shared link stays the standalone page.
  const fromResources = Boolean(useLocation().state?.fromResources)

  const access = useExperienceAccess(language)
  const signupUrl = pickSignupUrl(language, {
    pt: EXPERIENCE_SIGNUP_URL_PT,
    es: EXPERIENCE_SIGNUP_URL_ES,
  })

  let body
  if (access.status === 'checking') {
    // Also what the server prerenders under the header: an empty cream band — nothing gated.
    body = (
      <section className="exp-gate" role="status">
        <span className="exp-sr">{t('experiencia.loading')}</span>
      </section>
    )
  } else if (access.status === 'unlocked') {
    body = (
      <main aria-label={t('experiencia.mainAria')}>
        <ExperienceContent
          videos={access.videos}
          recipeUrl={EXPERIENCE_RECIPE_URL}
          joinUrl={pickJoinUrl(language, EXPERIENCE_JOIN_URL)}
        />
      </main>
    )
  } else {
    body = (
      <main aria-label={t('experiencia.mainAria')}>
        <ExperienceGate
          error={access.error}
          submitting={access.submitting}
          onSubmit={access.submit}
          signupUrl={signupUrl}
        />
      </main>
    )
  }

  return (
    <>
      <NavHeaders standalone spaceColor={EXPERIENCE_CREAM} />
      <div className="exp-page">
        {body}
        {fromResources && <BackToResourcesButton />}
      </div>
    </>
  )
}

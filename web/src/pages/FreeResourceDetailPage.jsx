import '@fontsource/nunito/400.css'
import '@fontsource/nunito/600.css'
import '@fontsource/nunito/700.css'
import { useParams } from 'react-router-dom'
import '../components/experience/experience.css'
import '../components/resources/resources.css'
import NavHeaders from '../components/common/NavHeaders.jsx'
import { EXPERIENCE_CREAM } from '../config/constants.js'
import ExperienceGate from '../components/experience/ExperienceGate.jsx'
import ResourceContent from '../components/resources/ResourceContent.jsx'
import BackToResourcesButton from '../components/resources/BackToResourcesButton.jsx'
import { useTranslation } from '../hooks/useTranslation.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'
import { useNoIndex } from '../hooks/useNoIndex.js'
import { useHtmlLang } from '../hooks/useHtmlLang.js'
import { useFreeResource } from '../hooks/useFreeResources.js'
import { pickJoinUrl, pickSignupUrl } from '../utils/experienceAccess.js'
import { EXPERIENCE_JOIN_URL, EXPERIENCE_SIGNUP_URL_ES, EXPERIENCE_SIGNUP_URL_PT } from '../constants/env.js'

/**
 * One free experience (/recursos/:uuid). A device that already passed the email check sees it straight away;
 * anyone else is asked for their email here, on the same address, and then sees what they clicked.
 */
export default function FreeResourceDetailPage() {
  const { uuid } = useParams()
  const { t, language } = useTranslation()
  const resource = useFreeResource(uuid, language)
  useDocumentTitle(resource.item?.title ? `${resource.item.title} | Rise Up Kids` : t('resources.itemPageTitle'))
  useHtmlLang(language)
  useNoIndex()

  const signupUrl = pickSignupUrl(language, { pt: EXPERIENCE_SIGNUP_URL_PT, es: EXPERIENCE_SIGNUP_URL_ES })

  let body
  if (resource.status === 'checking') {
    // Also what the site build writes into the page: nothing of the experience.
    body = (
      <section className="exp-band rec-message" role="status">
        <div className="exp-wrap">{t('experiencia.loading')}</div>
      </section>
    )
  } else if (resource.status === 'open') {
    body = <ResourceContent item={resource.item} joinUrl={pickJoinUrl(language, EXPERIENCE_JOIN_URL)} />
  } else if (resource.status === 'locked') {
    body = (
      <ExperienceGate
        error={resource.error}
        submitting={resource.submitting}
        onSubmit={resource.submit}
        signupUrl={signupUrl}
      />
    )
  } else {
    const gone = resource.status === 'notFound'
    body = (
      <section className="exp-band rec-message" role="alert">
        <div className="exp-wrap">
          <h2>{t(gone ? 'resources.notFound' : 'resources.itemError')}</h2>
          {!gone && (
            <button type="button" className="exp-btn" onClick={resource.retry}>
              {t('resources.retry')}
            </button>
          )}
        </div>
      </section>
    )
  }

  return (
    <>
      <NavHeaders standalone spaceColor={EXPERIENCE_CREAM} />
      <main className="exp-page rec-item" aria-label={t('resources.mainAria')}>
        {body}
        <BackToResourcesButton />
      </main>
    </>
  )
}

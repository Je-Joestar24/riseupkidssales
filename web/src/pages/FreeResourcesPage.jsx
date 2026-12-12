import { Box } from '@mui/material'
import PageSeo from '../components/seo/PageSeo.jsx'
import NavHeaders from '../components/common/NavHeaders.jsx'
import FooterMain from '../components/home/footer/FooterMain.jsx'
import FreebieCarousel from '../components/resources/FreebieCarousel.jsx'
import VideoLibrary from '../components/resources/VideoLibrary.jsx'
import { useTranslation } from '../hooks/useTranslation.js'
import { useFreeResourceList } from '../hooks/useFreeResources.js'
import '../components/resources/resources.css'

/** Free Resources (/recursos): the free activities on top (they ask for an email), the public video library below. */
export default function FreeResourcesPage() {
  const { t, language } = useTranslation()
  const list = useFreeResourceList(language)

  return (
    <>
      <PageSeo seoKey="resources" />
      <NavHeaders standalone />
      <Box component="main" className="rec-page" aria-label={t('resources.mainAria')}>
        <div className="rec-wrap">
          <h1>{t('resources.title')}</h1>
          <section aria-labelledby="rec-activities">
            <h2 id="rec-activities">{t('resources.activitiesTitle')}</h2>
            <FreebieCarousel items={list.items} />
            {list.status === 'error' && (
              <div className="rec-more-error" role="alert">
                <p className="rec-note">{t('resources.listError')}</p>
                <button type="button" className="rec-btn" onClick={list.retry}>
                  {t('resources.retry')}
                </button>
              </div>
            )}
          </section>
          <section className="rec-library" aria-labelledby="rec-videos">
            <h2 id="rec-videos">{t('resources.videosTitle')}</h2>
            <VideoLibrary />
          </section>
        </div>
      </Box>
      <FooterMain />
    </>
  )
}

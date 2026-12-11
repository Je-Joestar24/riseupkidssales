import { Box } from '@mui/material'
import PageSeo from '../components/seo/PageSeo.jsx'
import NavHeaders from '../components/common/NavHeaders.jsx'
import FooterMain from '../components/home/footer/FooterMain.jsx'
import FeaturedActivity from '../components/resources/FeaturedActivity.jsx'
import ResourceGrid from '../components/resources/ResourceGrid.jsx'
import { useTranslation } from '../hooks/useTranslation.js'
import { useFreeResourceList } from '../hooks/useFreeResources.js'
import '../components/resources/resources.css'

/** Free Resources (/recursos): the built-in activity first, then the experiences an admin marked as free. */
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
            <FeaturedActivity />
          </section>
          <section className="rec-library" aria-labelledby="rec-videos">
            <h2 id="rec-videos">{t('resources.videosTitle')}</h2>
            <ResourceGrid status={list.status} items={list.items} onRetry={list.retry} />
          </section>
        </div>
      </Box>
      <FooterMain />
    </>
  )
}

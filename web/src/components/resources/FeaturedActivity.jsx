import { Link } from 'react-router-dom'
import { useTranslation } from '../../hooks/useTranslation.js'
import { FEATURED_PATH } from '../../utils/freeResourceAccess.js'
import { withLanguage } from '../../utils/salesLanguage.js'
import coverUrl from '../../assets/images/resources/smoothie-cover.webp'

/** The built-in Smoothie activity. It does not depend on the admin's list. */
export default function FeaturedActivity() {
  const { t, language } = useTranslation()
  return (
    <article className="rec-featured">
      <img src={coverUrl} alt={t('resources.featured.imageAlt')} />
      <div className="rec-copy">
        <h3>{t('resources.featured.title')}</h3>
        <p>{t('resources.featured.text')}</p>
        <Link className="rec-btn" to={withLanguage(FEATURED_PATH, language)} state={{ fromResources: true }}>
          {t('resources.featured.button')}
          {/* A non-breaking space keeps the arrow with the last word */}
          <span aria-hidden="true">{'\u00a0→'}</span>
        </Link>
        <p className="rec-hint">{t('resources.featured.hint')}</p>
      </div>
    </article>
  )
}

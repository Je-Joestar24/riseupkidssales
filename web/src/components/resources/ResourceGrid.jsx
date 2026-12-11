import { Link } from 'react-router-dom'
import { useTranslation } from '../../hooks/useTranslation.js'
import { resourcePath, safeAssetUrl } from '../../utils/freeResourceAccess.js'
import { withLanguage } from '../../utils/salesLanguage.js'

const PLAY = (
  <span className="rec-play">
    <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
      <path d="M2 1 L17 10 L2 19 Z" fill="#fff" />
    </svg>
  </span>
)

const SOON = [0, 1, 2]

function Placeholders({ label }) {
  return (
    <ul className="rec-grid">
      {SOON.map((index) => (
        <li key={index}>
          <div className="rec-thumb">{label}</div>
        </li>
      ))}
    </ul>
  )
}

/** The admin's free experiences: loading, a problem, none yet, or the cards. */
export default function ResourceGrid({ status, items, onRetry }) {
  const { t, language } = useTranslation()

  if (status === 'loading') {
    return (
      <div role="status" aria-label={t('resources.loading')}>
        <Placeholders label="" />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div role="alert">
        <p className="rec-note">{t('resources.listError')}</p>
        <button type="button" className="rec-btn" onClick={onRetry}>
          {t('resources.retry')}
        </button>
      </div>
    )
  }

  if (items.length === 0) return <Placeholders label={t('resources.soon')} />

  return (
    <ul className="rec-grid">
      {items.map((item) => {
        const cover = safeAssetUrl(item.coverImage)
        const count =
          item.videoCount === 1
            ? t('resources.videoCountOne')
            : t('resources.videoCountMany').replace('{{count}}', item.videoCount)
        return (
          <li key={item.uuid}>
            <Link className="rec-card" to={withLanguage(resourcePath(item.uuid), language)}>
              <div className="rec-thumb">{cover ? <img src={cover} alt="" loading="lazy" /> : PLAY}</div>
              <h3>{item.title}</h3>
              {item.description && <p className="rec-text">{item.description}</p>}
              <p className="rec-count">{count}</p>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

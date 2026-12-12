import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from '../../hooks/useTranslation.js'
import { FEATURED_PATH, resourcePath, safeAssetUrl } from '../../utils/freeResourceAccess.js'
import { withLanguage } from '../../utils/salesLanguage.js'
import coverUrl from '../../assets/images/resources/smoothie-cover.webp'

function Arrow({ side, label, onClick }) {
  return (
    <button type="button" className={`rec-arrow rec-arrow-${side}`} aria-label={label} onClick={onClick}>
      <svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true">
        <path
          d={side === 'prev' ? 'M10 2 L2 10 L10 18' : 'M2 2 L10 10 L2 18'}
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}

function ActivityCard({ activity, shown }) {
  const { t } = useTranslation()
  return (
    // Hidden cards keep their place, so the card never changes height and the page doesn't jump.
    <article className="rec-featured" style={shown ? undefined : { visibility: 'hidden' }}>
      <div className="rec-cover">
        {activity.cover ? (
          <img src={activity.cover} alt={activity.coverAlt} />
        ) : (
          <span className="rec-play">
            <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
              <path d="M2 1 L17 10 L2 19 Z" fill="#fff" />
            </svg>
          </span>
        )}
      </div>
      <div className="rec-copy">
        <h3>{activity.title}</h3>
        {activity.text && <p className="rec-text">{activity.text}</p>}
        <Link className="rec-btn" to={activity.to} state={activity.state}>
          {t('resources.featured.button')}
          {/* A non-breaking space keeps the arrow with the last word */}
          <span aria-hidden="true">{' →'}</span>
        </Link>
        <p className="rec-hint">{t('resources.featured.hint')}</p>
      </div>
    </article>
  )
}

/**
 * The free activities, one at a time: the built-in Smoothie, then the experiences an admin marked as free.
 * Side arrows appear only when there is more than one.
 */
export default function FreebieCarousel({ items }) {
  const { t, language } = useTranslation()
  const [index, setIndex] = useState(0)

  const activities = [
    {
      key: 'smoothie',
      title: t('resources.featured.title'),
      text: t('resources.featured.text'),
      cover: coverUrl,
      coverAlt: t('resources.featured.imageAlt'),
      to: withLanguage(FEATURED_PATH, language),
      state: { fromResources: true },
    },
    ...items.map((item) => ({
      key: item.uuid,
      title: item.title,
      text: item.description,
      cover: safeAssetUrl(item.coverImage),
      coverAlt: '',
      to: withLanguage(resourcePath(item.uuid), language),
    })),
  ]
  const total = activities.length
  // The list can get shorter (another language, a reload), so the position is wrapped on every render.
  const current = index % total
  const move = (step) => setIndex((current + step + total) % total)

  return (
    <div className="rec-carousel">
      <div className="rec-slides" aria-live="polite">
        {activities.map((activity, position) => (
          <ActivityCard key={activity.key} activity={activity} shown={position === current} />
        ))}
      </div>
      {total > 1 && (
        <>
          <Arrow side="prev" label={t('resources.previous')} onClick={() => move(-1)} />
          <Arrow side="next" label={t('resources.next')} onClick={() => move(1)} />
        </>
      )}
    </div>
  )
}

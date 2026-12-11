import { useTranslation } from '../../hooks/useTranslation.js'
import { isBunnyEmbedUrl, withPlayerParams } from '../../utils/experienceAccess.js'
import ExperienceFooter from './ExperienceFooter.jsx'
import logoUrl from '../../assets/images/experience/logo.png'
import recipeCardsUrl from '../../assets/images/experience/recipe-cards.jpg'

const PLAY_ICON = (
  <svg width="16" height="18" viewBox="0 0 18 20" aria-hidden="true">
    <path d="M2 1 L17 10 L2 19 Z" fill="#fff" />
  </svg>
)

const RECIPE_ICON = (
  <svg width="22" height="24" viewBox="0 0 24 26" aria-hidden="true">
    <path d="M12 7c6 0 10 2 10 6 0 6-6 12-10 12S2 19 2 13c0-4 4-6 10-6z" fill="#fff" />
    <path d="M6 6l3 1.5L12 3l3 4.5L18 6l-2 3H8z" fill="#fff" />
  </svg>
)

/** The unlocked page: welcome, the videos, the recipe, and the way to join. */
export default function ExperienceContent({ videos, recipeUrl, joinUrl }) {
  const { t } = useTranslation()
  const safeVideos = (videos || []).filter(isBunnyEmbedUrl)

  return (
    <>
      <section className="exp-band exp-hero">
        <div className="exp-wrap">
          <img className="exp-logo" src={logoUrl} alt="Rise Up Kids" />
          <h1>{t('experiencia.content.title')}</h1>
          <p className="exp-sub">
            <span>{t('experiencia.content.sub1')}</span>
            <br />
            <b>{t('experiencia.content.sub2')}</b>
          </p>
        </div>
      </section>

      <section className="exp-band exp-videos">
        <div className="exp-wrap">
          <h2>{t('experiencia.content.readyTitle')}</h2>
          <p>{t('experiencia.content.readyText')}</p>
          <div className="exp-gifts">
            <div className="exp-gift">
              <div className="exp-ic">{PLAY_ICON}</div>
              <span>{t('experiencia.content.giftVideo1')}</span>
            </div>
            <div className="exp-gift">
              <div className="exp-ic">{PLAY_ICON}</div>
              <span>{t('experiencia.content.giftVideo2')}</span>
            </div>
            <div className="exp-gift">
              <span className="exp-badge">{t('experiencia.content.free')}</span>
              <div className="exp-ic exp-teal">{RECIPE_ICON}</div>
              <span>{t('experiencia.content.giftRecipe')}</span>
            </div>
          </div>
        </div>
      </section>

      {safeVideos.map((src, index) => (
        <section key={`video-${index}`} className={`exp-vband${index > 0 ? ' exp-vband-next' : ''}`}>
          <div className="exp-wrap">
            <h3>
              <span>{index + 1}</span>
              <b>{`${t('experiencia.content.videoLabel')} ${index + 1}`}</b>
            </h3>
            <div className="exp-frame">
              <iframe
                src={withPlayerParams(src)}
                title={`${t('experiencia.content.videoLabel')} ${index + 1}`}
                loading="lazy"
                allowFullScreen
                allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </section>
      ))}

      <section className="exp-band exp-recipeband">
        <div className="exp-wrap">
          <img className="exp-cards" src={recipeCardsUrl} alt="" />
          {recipeUrl && (
            <a className="exp-btn" href={recipeUrl} target="_blank" rel="noopener noreferrer">
              {t('experiencia.content.recipeButton')}
            </a>
          )}
        </div>
      </section>

      <section className="exp-band exp-join">
        <div className="exp-wrap">
          <h2>{t('experiencia.content.joinTitle')}</h2>
          <p>{t('experiencia.content.joinText')}</p>
          <p className="exp-stars">
            <span>★</span> Reach for the stars <span>★</span>
          </p>
          {joinUrl && (
            <a className="exp-btn exp-gold" href={joinUrl}>
              {t('experiencia.content.joinButton')}
            </a>
          )}
        </div>
      </section>

      <ExperienceFooter />
    </>
  )
}

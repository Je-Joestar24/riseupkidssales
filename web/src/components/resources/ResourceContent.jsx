import { useTranslation } from '../../hooks/useTranslation.js'
import { isBunnyEmbedUrl, withPlayerParams } from '../../utils/experienceAccess.js'
import { safeAssetUrl } from '../../utils/freeResourceAccess.js'
import ExperienceFooter from '../experience/ExperienceFooter.jsx'

/** An opened experience: title, videos in order, the printable if there is one, and the way to join. */
export default function ResourceContent({ item, joinUrl }) {
  const { t } = useTranslation()
  const videos = (item.videos || []).filter((video) => isBunnyEmbedUrl(video.embedUrl))
  const printable = item.printable || {}
  const printImage = safeAssetUrl(printable.image)
  const printUrl = safeAssetUrl(printable.url)

  return (
    <>
      <section className="exp-band exp-hero">
        <div className="exp-wrap">
          <h1>{item.title}</h1>
          {item.description && <p className="exp-sub">{item.description}</p>}
        </div>
      </section>

      {videos.map((video, index) => (
        <section key={video.id} className={`exp-vband${index > 0 ? ' exp-vband-next' : ''}`}>
          <div className="exp-wrap">
            <h2>
              <span className="exp-number">{index + 1}</span>
              <b>{video.title}</b>
            </h2>
            <div className="exp-frame">
              <iframe
                src={withPlayerParams(video.embedUrl)}
                title={video.title}
                loading="lazy"
                allowFullScreen
                allow="accelerometer; gyroscope; encrypted-media; picture-in-picture; fullscreen"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </section>
      ))}

      {(printImage || printUrl) && (
        <section className="exp-band exp-recipeband">
          <div className="exp-wrap">
            {printImage && <img className="rec-printimage" src={printImage} alt="" />}
            {printUrl && (
              <a className="exp-btn" href={printUrl} target="_blank" rel="noopener noreferrer">
                {printable.button || t('resources.print')}
              </a>
            )}
          </div>
        </section>
      )}

      <section className="exp-band exp-join">
        <div className="exp-wrap">
          <h2>{t('experiencia.content.joinTitle')}</h2>
          <p>{t('experiencia.content.joinText')}</p>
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

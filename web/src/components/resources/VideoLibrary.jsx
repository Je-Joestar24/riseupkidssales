import { LIBRARY_VIDEOS } from '../../constants/libraryVideos.js'

/** The public YouTube videos: playable right here, no email needed. */
export default function VideoLibrary() {
  return (
    <ul className="rec-grid">
      {LIBRARY_VIDEOS.map((video) => (
        <li key={video.id}>
          <div className="rec-frame">
            <iframe
              src={`https://www.youtube.com/embed/${video.id}`}
              title={video.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
          <h3>{video.title}</h3>
        </li>
      ))}
    </ul>
  )
}

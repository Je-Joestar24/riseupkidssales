import FloatingNavButton from '../common/FloatingNavButton.jsx'
import { useTranslation } from '../../hooks/useTranslation.js'
import { RESOURCES_PATH } from '../../utils/freeResourceAccess.js'
import { withLanguage } from '../../utils/salesLanguage.js'

const BACK_ICON = (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
)

/** The way back from an experience to the Free Resources list, where the home button sits elsewhere. */
export default function BackToResourcesButton() {
  const { t, language } = useTranslation()
  return (
    <FloatingNavButton to={withLanguage(RESOURCES_PATH, language)} label={t('resources.title')}>
      {BACK_ICON}
    </FloatingNavButton>
  )
}

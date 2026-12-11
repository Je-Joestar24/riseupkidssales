import { lazy, Suspense } from 'react'
import { Navigate, useLocation, useRoutes } from 'react-router-dom'
import HomePageBackButton from '../../components/common/HomePageBackButton.jsx'
import PrelaunchCheckoutRedirect from '../../components/common/PrelaunchCheckoutRedirect.jsx'
import LanguageQuerySync from './LanguageQuerySync.jsx'
import HomePage from '../../pages/HomePage.jsx'
import ParentPage from '../../pages/ParentPage.jsx'
import SchoolsPage from '../../pages/SchoolsPage.jsx'
import FreeResourcesPage from '../../pages/FreeResourcesPage.jsx'
import FreeResourceDetailPage from '../../pages/FreeResourceDetailPage.jsx'
import PrivacySettingsPage from '../../pages/PrivacySettingsPage.jsx'
import LegalPrivacyPage from '../../pages/LegalPrivacyPage.jsx'
import LegalTermsPage from '../../pages/LegalTermsPage.jsx'
import ExperienciaPage from '../../pages/ExperienciaPage.jsx'
import FreeSignupPage from '../../pages/FreeSignupPage.jsx'

const CheckoutPage = lazy(() => import('../../pages/CheckoutPage.jsx'))
const CheckoutRegister = lazy(() => import('../../pages/CheckoutRegister.jsx'))
const CheckoutSuccess = lazy(() => import('../../pages/CheckoutSuccess.jsx'))

function CheckoutPageLazy() {
  return (
    <PrelaunchCheckoutRedirect>
      <Suspense fallback={null}>
        <CheckoutPage />
      </Suspense>
    </PrelaunchCheckoutRedirect>
  )
}

function CheckoutRegisterLazy() {
  return (
    <PrelaunchCheckoutRedirect>
      <Suspense fallback={null}>
        <CheckoutRegister />
      </Suspense>
    </PrelaunchCheckoutRedirect>
  )
}

function CheckoutSuccessLazy() {
  return (
    <PrelaunchCheckoutRedirect>
      <Suspense fallback={null}>
        <CheckoutSuccess />
      </Suspense>
    </PrelaunchCheckoutRedirect>
  )
}

/** The video library became the Free Resources page: old links keep working, in the same language. */
function VideosRedirect() {
  const { search } = useLocation()
  return <Navigate to={{ pathname: '/recursos', search }} replace />
}

/**
 * Shared between client (`useRoutes`) and SSR (`useRoutes` inside `StaticRouter`).
 * /privacy and /terms are prerendered React routes (see PRERENDER_PATHS).
 */
export const appRouteObjects = [
  { path: '/', element: <HomePage /> },
  { path: '/parents', element: <ParentPage /> },
  { path: '/schools', element: <SchoolsPage /> },
  { path: '/recursos', element: <FreeResourcesPage /> },
  { path: '/recursos/:uuid', element: <FreeResourceDetailPage /> },
  { path: '/videos', element: <VideosRedirect /> },
  { path: '/privacy', element: <LegalPrivacyPage /> },
  { path: '/terms', element: <LegalTermsPage /> },
  { path: '/privacy-settings', element: <PrivacySettingsPage /> },
  // Hidden free-freebie page: not linked from anywhere, noindex, not in the sitemap.
  { path: '/experiencia', element: <ExperienciaPage /> },
  { path: '/free', element: <FreeSignupPage path="/free" /> },
  { path: '/gratis', element: <FreeSignupPage path="/gratis" /> },
  { path: '/checkout', element: <CheckoutPageLazy /> },
  { path: '/checkout/register', element: <CheckoutRegisterLazy /> },
  { path: '/checkout/success', element: <CheckoutSuccessLazy /> },
  { path: '*', element: <Navigate to="/" replace /> },
]

export function AppRouteSwitch() {
  const routeElement = useRoutes(appRouteObjects)
  return (
    <>
      <LanguageQuerySync />
      {routeElement}
      <HomePageBackButton />
    </>
  )
}

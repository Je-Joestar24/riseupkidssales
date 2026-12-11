import { Box, Button } from '@mui/material'
import { Link as RouterLink, useLocation } from 'react-router-dom'
import { useTranslation } from '../../hooks/useTranslation.js'
import { RESOURCES_PATH } from '../../utils/freeResourceAccess.js'
import { withLanguage } from '../../utils/salesLanguage.js'

/** The header link to the Free Resources page, keeping the visitor's language. Shorter words on phones. */
function NavResourcesLink() {
  const { t, language } = useTranslation()
  const { pathname } = useLocation()

  return (
    <Button
      component={RouterLink}
      to={withLanguage(RESOURCES_PATH, language)}
      aria-current={pathname === RESOURCES_PATH ? 'page' : undefined}
      sx={{
        minWidth: 0,
        px: 0,
        py: 0,
        fontSize: { xs: 14, sm: 16 },
        fontWeight: 700,
        textTransform: 'none',
        whiteSpace: 'nowrap',
        color: 'secondary.main',
        '&:hover': { backgroundColor: 'transparent', opacity: 0.8 },
      }}
    >
      <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
        {t('nav.resources')}
      </Box>
      <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
        {t('nav.resourcesShort')}
      </Box>
    </Button>
  )
}

export default NavResourcesLink

import IconButton from '@mui/material/IconButton'
import { Link as RouterLink } from 'react-router-dom'

/** Round icon link fixed to the lower-right corner (the "go home" and "back to the list" buttons). */
export default function FloatingNavButton({ to, label, children }) {
  return (
    <IconButton
      component={RouterLink}
      to={to}
      aria-label={label}
      sx={{
        position: 'fixed',
        bottom: (theme) => theme.spacing(3),
        right: (theme) => theme.spacing(3),
        zIndex: (theme) => theme.zIndex.snackbar,
        bgcolor: 'secondary.main',
        color: 'common.white',
        p: 2,
        boxShadow: 8,
        borderRadius: '50%',
        transition: (theme) =>
          theme.transitions.create(['background-color', 'box-shadow', 'transform'], {
            duration: theme.transitions.duration.short,
          }),
        '&:hover': {
          bgcolor: '#4db8b8',
          color: 'common.white',
          boxShadow: 10,
          transform: 'scale(1.1)',
        },
        '&:focus-visible': {
          outline: '3px solid #f2af10',
          outlineOffset: '3px',
        },
      }}
    >
      {children}
    </IconButton>
  )
}

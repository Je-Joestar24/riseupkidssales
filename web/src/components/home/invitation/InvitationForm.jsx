import { useState } from 'react'
import { Box, Button, CircularProgress, Grid, TextField, Typography, Checkbox, FormControlLabel } from '@mui/material'
import StarIcon from '@mui/icons-material/Star'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { useTranslation } from '../../../hooks/useTranslation.js'
import { useInvitationCopy } from '../../../hooks/useInvitationCopy.js'
import { submitInvitation } from '../../../services/invitationService.js'
import { trackMetaEvent } from '../../../analytics/metaPixel.js'
import LeadConfirmationMessage from '../../shared/LeadConfirmationMessage.jsx'
import { usePreviewConfirmation } from '../../../hooks/usePreviewConfirmation.js'
import { useWhatsAppCheck } from '../../../hooks/useWhatsAppCheck.js'

export default function InvitationForm() {
    const { t, language } = useTranslation()
    const { submitLabel } = useInvitationCopy()
    const [values, setValues] = useState({
        name: '',
        email: '',
        whatsapp: '',
        age: '',
        consent: false,
    })
    const [touched, setTouched] = useState({})
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState(false)
    const previewConfirmation = usePreviewConfirmation()
    const whatsappCheck = useWhatsAppCheck()

    const handleChange = (field) => (e) => {
        const value = field === 'consent' ? e.target.checked : e.target.value
        setValues((prev) => ({ ...prev, [field]: value }))
        setError(false)
        if (field === 'whatsapp') whatsappCheck.clear()
    }

    const handleBlur = (field) => () => {
        setTouched((prev) => ({ ...prev, [field]: true }))
        // Tell the person right away if the number cannot work (wrong country code, impossible area code, typo).
        if (field === 'whatsapp' && values.whatsapp.trim()) whatsappCheck.check(values.whatsapp)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setTouched({ name: true, email: true, whatsapp: true, age: true, consent: true })
        const hasError =
            !values.name.trim() ||
            !values.email.trim() ||
            !values.whatsapp.trim() ||
            !values.age.trim() ||
            !values.consent
        if (!values.whatsapp.trim()) whatsappCheck.check('')
        if (hasError) return

        setLoading(true)
        setSuccess(false)
        setError(false)
        try {
            const whatsappResult = await whatsappCheck.check(values.whatsapp)
            if (!whatsappResult.valid) return // the message is shown under the field; `finally` stops the spinner
            await submitInvitation({
                parentName: values.name.trim(),
                email: values.email.trim(),
                whatsapp: whatsappResult.e164,
                age: values.age.trim(),
                language,
                consent: values.consent,
            })
            setSuccess(true)
            trackMetaEvent('Lead', { content_name: 'founding_families_waitlist' })
        } catch (err) {
            // Was previously silent — a submission failure (e.g. reCAPTCHA not configured, the
            // API being unreachable) looked exactly like the button doing nothing at all.
            console.error('[InvitationForm] submission failed:', err)
            const data = err?.response?.data
            if (data?.code === 'INVALID_WHATSAPP') {
                // The server checks the number more strictly than the browser: show its reason under the field.
                whatsappCheck.showReason(data.reason || 'invalid_number')
            } else {
                setError(true)
            }
        } finally {
            setLoading(false)
        }
    }

    const nameError = touched.name && !values.name.trim()
    const emailError = touched.email && !values.email.trim()
    const ageError = touched.age && !values.age.trim()
    const consentError = touched.consent && !values.consent

    if (success || previewConfirmation) {
        return <LeadConfirmationMessage />
    }

    return (
        <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{ '& > * + *': { mt: { xs: 2, md: 2.5 } } }}
        >
            <Grid
                container
                spacing={{ xs: 2, md: 2.5 }}
                sx={{ justifyContent: 'space-between', marginBottom: { xs: 2, md: 3 } }}
            >
                <Grid item xs={12} md={6} sx={{ width: { xs: '100%', md: '48%' } }}>
                    <Typography
                        component="label"
                        htmlFor="invitation-name"
                        sx={{
                            display: 'block',
                            fontSize: { xs: '1rem', md: '1.125rem' },
                            mb: { xs: 0.75, md: 1 },
                            color: 'grey.900',
                            opacity: 0.9,
                            fontWeight: 700,
                        }}
                    >
                        {t('invitation.form.nameLabel')}
                    </Typography>
                    <TextField
                        id="invitation-name"
                        type="text"
                        required
                        fullWidth
                        placeholder={t('invitation.form.namePlaceholder')}
                        value={values.name}
                        onChange={handleChange('name')}
                        onBlur={handleBlur('name')}
                        variant="outlined"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                fontSize: { xs: '1rem', md: '1.125rem' },
                                px: { xs: 1.75, md: 2.5 },
                                fontWeight: 600,
                                borderRadius: 2,
                                bgcolor: 'white',
                                borderWidth: 2,
                                '& fieldset': { borderWidth: 2, borderColor: 'secondary.main' },
                                '&:hover fieldset': { borderColor: 'secondary.dark' },
                                '&.Mui-focused fieldset': {
                                    borderWidth: 2,
                                    borderColor: 'secondary.main',
                                    boxShadow: '0 0 0 4px rgba(98, 202, 202, 0.3)',
                                },
                            },
                        }}
                        inputProps={{
                            'aria-required': true,
                            'aria-invalid': nameError,
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6} sx={{ width: { xs: '100%', md: '48%' } }}>
                    <Typography
                        component="label"
                        htmlFor="invitation-email"
                        sx={{
                            display: 'block',
                            fontSize: { xs: '1rem', md: '1.125rem' },
                            mb: { xs: 0.75, md: 1 },
                            color: 'grey.900',
                            opacity: 0.9,
                            fontWeight: 700,
                        }}
                    >
                        {t('invitation.form.emailLabel')}
                    </Typography>
                    <TextField
                        id="invitation-email"
                        type="email"
                        required
                        fullWidth
                        placeholder={t('invitation.form.emailPlaceholder')}
                        value={values.email}
                        onChange={handleChange('email')}
                        onBlur={handleBlur('email')}
                        variant="outlined"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                fontSize: { xs: '1rem', md: '1.125rem' },
                                px: { xs: 1.75, md: 2.5 },
                                borderRadius: 2,
                                bgcolor: 'white',
                                '& fieldset': { borderWidth: 2, borderColor: 'secondary.main' },
                                '&:hover fieldset': { borderColor: 'secondary.dark' },
                                '&.Mui-focused fieldset': {
                                    borderWidth: 2,
                                    borderColor: 'secondary.main',
                                    boxShadow: '0 0 0 4px rgba(98, 202, 202, 0.3)',
                                },
                                fontWeight: 600,
                            },
                        }}
                        inputProps={{
                            'aria-required': true,
                            'aria-invalid': emailError,
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6} sx={{ width: { xs: '100%', md: '48%' } }}>
                    <Typography
                        component="label"
                        htmlFor="invitation-whatsapp"
                        sx={{
                            display: 'block',
                            fontSize: { xs: '1rem', md: '1.125rem' },
                            mb: { xs: 0.75, md: 1 },
                            color: 'grey.900',
                            opacity: 0.9,
                            fontWeight: 700,
                        }}
                    >
                        {t('invitation.form.whatsappLabel')}
                    </Typography>
                    <TextField
                        id="invitation-whatsapp"
                        type="tel"
                        fullWidth
                        placeholder={t('invitation.form.whatsappPlaceholder')}
                        value={values.whatsapp}
                        onChange={handleChange('whatsapp')}
                        onBlur={handleBlur('whatsapp')}
                        error={whatsappCheck.hasError}
                        helperText={whatsappCheck.hasError ? whatsappCheck.message : ''}
                        inputProps={{
                            'aria-required': true,
                            'aria-invalid': whatsappCheck.hasError,
                        }}
                        variant="outlined"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                fontSize: { xs: '1rem', md: '1.125rem' },
                                px: { xs: 1.75, md: 2.5 },
                                borderRadius: 2,
                                bgcolor: 'white',
                                fontWeight: 600,
                                '& fieldset': { borderWidth: 2, borderColor: 'secondary.main' },
                                '&:hover fieldset': { borderColor: 'secondary.dark' },
                                '&.Mui-focused fieldset': {
                                    borderWidth: 2,
                                    borderColor: 'secondary.main',
                                    boxShadow: '0 0 0 4px rgba(98, 202, 202, 0.3)',
                                },
                            },
                        }}
                    />
                </Grid>
                <Grid item xs={12} md={6} sx={{ width: { xs: '100%', md: '48%' } }}>
                    <Typography
                        component="label"
                        htmlFor="invitation-age"
                        sx={{
                            display: 'block',
                            fontSize: { xs: '1rem', md: '1.125rem' },
                            mb: { xs: 0.75, md: 1 },
                            color: 'grey.900',
                            opacity: 0.9,
                            fontWeight: 700,
                        }}
                    >
                        {t('invitation.form.ageLabel')}
                    </Typography>
                    <TextField
                        id="invitation-age"
                        type="text"
                        required
                        fullWidth
                        placeholder={t('invitation.form.agePlaceholder')}
                        value={values.age}
                        onChange={handleChange('age')}
                        onBlur={handleBlur('age')}
                        variant="outlined"
                        sx={{
                            '& .MuiOutlinedInput-root': {
                                fontSize: { xs: '1rem', md: '1.125rem' },
                                px: { xs: 1.75, md: 2.5 },
                                borderRadius: 2,
                                bgcolor: 'white',
                                fontWeight: 600,
                                '& fieldset': { borderWidth: 2, borderColor: 'secondary.main' },
                                '&:hover fieldset': { borderColor: 'secondary.dark' },
                                '&.Mui-focused fieldset': {
                                    borderWidth: 2,
                                    borderColor: 'secondary.main',
                                    boxShadow: '0 0 0 4px rgba(98, 202, 202, 0.3)',
                                },
                            },
                        }}
                        inputProps={{
                            'aria-required': true,
                            'aria-invalid': ageError,
                        }}
                    />
                </Grid>
            </Grid>
            <Box sx={{ my: { xs: 1.5, md: 2 } }}>
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={values.consent}
                            onChange={handleChange('consent')}
                            color="primary"
                            inputProps={{
                                'aria-required': true,
                                'aria-invalid': consentError,
                            }}
                        />
                    }
                    label={t('invitation.form.consentLabel')}
                    sx={{
                        '& .MuiFormControlLabel-label': {
                            fontFamily: 'Quicksand, sans-serif',
                            fontWeight: 600,
                            opacity: 0.9,
                            color: 'grey.900',
                            fontSize: { xs: '0.95rem', md: '1rem' },
                        },
                    }}
                />
            </Box>
            {error && (
                <Typography
                    role="alert"
                    sx={{ color: 'error.main', textAlign: 'center', fontWeight: 600 }}
                >
                    {t('invitation.form.error')}
                </Typography>
            )}
            <Button
                type="submit"
                fullWidth
                variant="contained"
                color="warning"
                disabled={loading || !values.consent}
                sx={{
                    py: { xs: 1.5, md: 2.25 },
                    px: { xs: 2.5, md: 5 },
                    fontSize: { xs: '1.2rem', sm: '1.35rem', md: '1.75rem' },
                    borderRadius: 2,
                    boxShadow: 2,
                    color: 'white',
                    '&:hover': {
                        boxShadow: 4,
                        transform: 'scale(1.02)',
                    },
                    '&:active': {
                        transform: 'scale(0.98)',
                    },
                    transition: 'box-shadow 0.2s ease, transform 0.2s ease',
                }}
                aria-label={submitLabel}
                aria-busy={loading}
            >
                {loading ? (
                    <>
                        <CircularProgress size={28} sx={{ color: 'white', mr: 1.5 }} aria-hidden />
                        {t('invitation.form.sending')}
                    </>
                ) : (
                    submitLabel
                )}
            </Button>
        </Box>
    )
}

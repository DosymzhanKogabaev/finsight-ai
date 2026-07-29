import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Card, CardContent, Divider, IconButton, Menu, MenuItem, Switch, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PillToggleGroup } from '../components/common/PillToggleGroup';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { useTheme as useAppTheme } from '../providers/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { updateProfile } from '../redux/slices/user/asyncReducers';
import { selectCurrentUser } from '../redux/slices/user/userSlice';
import { MainRoutes } from '../routes/routes/main';
import { CURRENCY_SYMBOLS } from '../utils';

const LANGUAGES = [
	{ code: 'en', labelKey: 'language.english' },
	{ code: 'ru', labelKey: 'language.russian' },
	{ code: 'kk', labelKey: 'language.kazakh' },
];

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
	<Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, mb: 1, display: 'block' }}>
		{children}
	</Typography>
);

export const Settings = () => {
	const { t, i18n } = useTranslation();
	const handleBack = useBackNavigate(MainRoutes.ACCOUNT);
	const dispatch = useAppDispatch();
	const { skin, setSkin, mode, setMode } = useAppTheme();
	const currentUser = useAppSelector(selectCurrentUser);

	const [languageAnchor, setLanguageAnchor] = useState<HTMLElement | null>(null);
	const [currencyAnchor, setCurrencyAnchor] = useState<HTMLElement | null>(null);

	const currentLanguage = LANGUAGES.find((l) => l.code === i18n.language) || LANGUAGES[0];
	const currentCurrency = currentUser?.currency || 'KZT';

	const handleLanguageSelect = (code: string) => {
		i18n.changeLanguage(code);
		setLanguageAnchor(null);
	};

	const handleCurrencySelect = (code: string) => {
		dispatch(updateProfile({ currency: code }));
		setCurrencyAnchor(null);
	};

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('settings.title')}</Typography>
			</Box>

			<SectionLabel>{t('settings.theme')}</SectionLabel>
			<Card elevation={2} sx={{ mb: 3 }}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
					<Box>
						<Typography variant="body1" sx={{ fontWeight: 700, mb: 1 }}>
							{t('settings.appSkin')}
						</Typography>
						<PillToggleGroup
							options={[
								{ value: 'classic', label: t('settings.classic') },
								{ value: 'aperture', label: t('settings.aperture') },
							]}
							value={skin}
							onChange={setSkin}
							fullWidth
						/>
					</Box>
					<Box>
						<Typography variant="body1" sx={{ fontWeight: 700, mb: 1 }}>
							{t('settings.appearance')}
						</Typography>
						<PillToggleGroup
							options={[
								{ value: 'light', label: t('settings.light') },
								{ value: 'dark', label: t('settings.dark') },
							]}
							value={mode}
							onChange={setMode}
							fullWidth
						/>
					</Box>
				</CardContent>
			</Card>

			<SectionLabel>{t('settings.general')}</SectionLabel>
			<Card elevation={2} sx={{ mb: 3 }}>
				<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
					<Box
						onClick={(e) => setLanguageAnchor(e.currentTarget)}
						sx={{
							display: 'flex',
							justifyContent: 'space-between',
							alignItems: 'center',
							p: 2,
							cursor: 'pointer',
							'&:hover': { bgcolor: 'action.hover' },
						}}
					>
						<Typography variant="body1" sx={{ fontWeight: 700 }}>
							{t('settings.language')}
						</Typography>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
							<Typography variant="body2" color="text.secondary">
								{t(currentLanguage.labelKey)}
							</Typography>
							<ChevronRightIcon sx={{ color: 'text.secondary' }} />
						</Box>
					</Box>
					<Divider />
					<Box
						onClick={(e) => setCurrencyAnchor(e.currentTarget)}
						sx={{
							display: 'flex',
							justifyContent: 'space-between',
							alignItems: 'center',
							p: 2,
							cursor: 'pointer',
							'&:hover': { bgcolor: 'action.hover' },
						}}
					>
						<Typography variant="body1" sx={{ fontWeight: 700 }}>
							{t('settings.currency')}
						</Typography>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
							<Typography variant="body2" color="text.secondary">
								{currentCurrency} ({CURRENCY_SYMBOLS[currentCurrency] || currentCurrency})
							</Typography>
							<ChevronRightIcon sx={{ color: 'text.secondary' }} />
						</Box>
					</Box>
				</CardContent>
			</Card>

			<Menu anchorEl={languageAnchor} open={!!languageAnchor} onClose={() => setLanguageAnchor(null)}>
				{LANGUAGES.map((l) => (
					<MenuItem key={l.code} selected={l.code === i18n.language} onClick={() => handleLanguageSelect(l.code)}>
						{t(l.labelKey)}
					</MenuItem>
				))}
			</Menu>

			<Menu anchorEl={currencyAnchor} open={!!currencyAnchor} onClose={() => setCurrencyAnchor(null)}>
				{Object.keys(CURRENCY_SYMBOLS).map((code) => (
					<MenuItem key={code} selected={code === currentCurrency} onClick={() => handleCurrencySelect(code)}>
						{code} ({CURRENCY_SYMBOLS[code]})
					</MenuItem>
				))}
			</Menu>

			<SectionLabel>{t('settings.notifications')}</SectionLabel>
			<Card elevation={2}>
				<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
						<Typography variant="body1" sx={{ fontWeight: 700 }}>
							{t('settings.emailNotifications')}
						</Typography>
						<Switch
							checked={!!currentUser?.email_notifications_enabled}
							onChange={(e) => dispatch(updateProfile({ email_notifications_enabled: e.target.checked }))}
						/>
					</Box>
					<Divider />
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
						<Typography variant="body1" sx={{ fontWeight: 700 }}>
							{t('settings.pushNotifications')}
						</Typography>
						<Switch
							checked={!!currentUser?.push_notifications_enabled}
							onChange={(e) => dispatch(updateProfile({ push_notifications_enabled: e.target.checked }))}
						/>
					</Box>
				</CardContent>
			</Card>
		</Box>
	);
};

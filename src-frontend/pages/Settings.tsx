import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
	Box,
	Card,
	CardContent,
	Divider,
	IconButton,
	Menu,
	MenuItem,
	Switch,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ThemeSkin, useTheme as useAppTheme } from '../providers/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { updateProfile } from '../redux/slices/user/asyncReducers';
import { selectCurrentUser } from '../redux/slices/user/userSlice';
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
	const navigate = useNavigate();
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
				<IconButton onClick={() => navigate(-1)} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('settings.title')}</Typography>
			</Box>

			<SectionLabel>{t('settings.theme')}</SectionLabel>
			<Card elevation={2} sx={{ mb: 3 }}>
				<CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
					<Box>
						<Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
							{t('settings.appSkin')}
						</Typography>
						<ToggleButtonGroup
							fullWidth
							value={skin}
							exclusive
							size="small"
							onChange={(_e, value: ThemeSkin | null) => value && setSkin(value)}
						>
							<ToggleButton value="classic">{t('settings.classic')}</ToggleButton>
							<ToggleButton value="aperture">{t('settings.aperture')}</ToggleButton>
						</ToggleButtonGroup>
					</Box>
					<Box>
						<Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
							{t('settings.appearance')}
						</Typography>
						<ToggleButtonGroup
							fullWidth
							value={mode}
							exclusive
							size="small"
							onChange={(_e, value: 'light' | 'dark' | null) => value && setMode(value)}
						>
							<ToggleButton value="light">{t('settings.light')}</ToggleButton>
							<ToggleButton value="dark">{t('settings.dark')}</ToggleButton>
						</ToggleButtonGroup>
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
						<Typography variant="body1" sx={{ fontWeight: 600 }}>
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
						<Typography variant="body1" sx={{ fontWeight: 600 }}>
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
						<Typography variant="body1" sx={{ fontWeight: 600 }}>
							{t('settings.emailNotifications')}
						</Typography>
						<Switch
							checked={!!currentUser?.email_notifications_enabled}
							onChange={(e) => dispatch(updateProfile({ email_notifications_enabled: e.target.checked }))}
						/>
					</Box>
					<Divider />
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 2 }}>
						<Typography variant="body1" sx={{ fontWeight: 600 }}>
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

import { Box, FormControl, InputLabel, MenuItem, Select, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { ThemeSkin, useTheme } from '../../providers/ThemeProvider';
import { ThemeToggle } from './ThemeToggle';

export const ThemeLanguageSwitchers = () => {
	const { i18n, t } = useTranslation();
	const { skin, setSkin } = useTheme();

	const changeLanguage = (lng: string) => {
		i18n.changeLanguage(lng);
	};

	return (
		<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
			<ToggleButtonGroup
				value={skin}
				exclusive
				size="small"
				onChange={(_e, newSkin: ThemeSkin | null) => {
					if (newSkin) setSkin(newSkin);
				}}
			>
				<ToggleButton value="classic">Classic</ToggleButton>
				<ToggleButton value="aperture">Aperture</ToggleButton>
			</ToggleButtonGroup>
			<ThemeToggle />
			<FormControl size="small" sx={{ minWidth: 120 }}>
				<InputLabel id="language-select-label">{t('language.title')}</InputLabel>
				<Select
					labelId="language-select-label"
					id="language-select"
					value={i18n.language}
					label={t('language.title')}
					onChange={(e) => changeLanguage(e.target.value)}
				>
					<MenuItem value="en">{t('language.english')}</MenuItem>
					<MenuItem value="ru">{t('language.russian')}</MenuItem>
					<MenuItem value="kk">{t('language.kazakh')}</MenuItem>
				</Select>
			</FormControl>
		</Box>
	);
};

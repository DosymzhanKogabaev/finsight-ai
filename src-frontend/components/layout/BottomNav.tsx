import AdjustOutlinedIcon from '@mui/icons-material/AdjustOutlined';
import AnalyticsOutlinedIcon from '@mui/icons-material/AnalyticsOutlined';
import BarChartOutlinedIcon from '@mui/icons-material/BarChartOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import CircleOutlinedIcon from '@mui/icons-material/CircleOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import GridViewOutlinedIcon from '@mui/icons-material/GridViewOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import ReorderOutlinedIcon from '@mui/icons-material/ReorderOutlined';
import { BottomNavigation, BottomNavigationAction, Paper, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { MainRoutes } from '../../routes/routes/main';
import { XXS_BREAKPOINT_PX } from '../../theme/breakpoints';

/**
 * Bottom navigation component for mobile-first design
 * Shows 5 main tabs: Dashboard, Transactions, Goals, Analytics, Categories
 */
export const BottomNav = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const location = useLocation();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';
	const isNarrow = useMediaQuery(`(max-width:${XXS_BREAKPOINT_PX}px)`);

	const tabs = [
		{
			route: MainRoutes.DASHBOARD,
			label: t('navigation.dashboard'),
			ClassicIcon: HomeOutlinedIcon,
			ApertureIcon: CircleOutlinedIcon,
		},
		{
			route: MainRoutes.TRANSACTIONS,
			label: t('navigation.transactions'),
			ClassicIcon: ReceiptLongOutlinedIcon,
			ApertureIcon: ReorderOutlinedIcon,
		},
		{
			route: MainRoutes.GOALS,
			label: t('navigation.goals'),
			ClassicIcon: FlagOutlinedIcon,
			ApertureIcon: AdjustOutlinedIcon,
		},
		{
			route: MainRoutes.ANALYTICS,
			label: t('navigation.analytics'),
			ClassicIcon: AnalyticsOutlinedIcon,
			ApertureIcon: BarChartOutlinedIcon,
		},
		{
			route: MainRoutes.CATEGORIES,
			label: t('navigation.categories'),
			ClassicIcon: CategoryOutlinedIcon,
			ApertureIcon: GridViewOutlinedIcon,
		},
	];

	// Determine current tab based on pathname
	const getCurrentTab = () => {
		const index = tabs.findIndex((tab) => tab.route === location.pathname);
		return index === -1 ? 0 : index;
	};

	const currentTab = getCurrentTab();

	const handleChange = (_event: React.SyntheticEvent, newValue: number) => {
		navigate(tabs[newValue].route);
	};

	return (
		<Paper
			sx={{
				position: 'fixed',
				bottom: 0,
				left: 0,
				right: 0,
				zIndex: 1000,
				borderTop: 1,
				borderColor: 'divider',
				width: '100%',
				maxWidth: 'var(--xs)',
				mx: 'auto',
			}}
			elevation={4}
		>
			<BottomNavigation showLabels value={currentTab} onChange={handleChange}>
				{tabs.map((tab) => {
					const Icon = isAperture ? tab.ApertureIcon : tab.ClassicIcon;

					return (
						<BottomNavigationAction
							key={tab.route}
							label={tab.label}
							icon={<Icon />}
							// Prevent the tab from taking focus on tap. Blurring after the
							// fact (tried previously) is too late — some mobile browsers
							// trigger an accessibility auto-zoom synchronously the instant
							// a small tap target receives focus, before React's onChange
							// even runs. Stopping focus at mousedown avoids it entirely.
							onMouseDown={(event) => event.preventDefault()}
							sx={{
								minWidth: isNarrow ? 'auto' : undefined,
								px: isNarrow ? 0.5 : undefined,
								'&.Mui-selected': {
									color: 'primary.main',
								},
								'& .MuiBottomNavigationAction-label': {
									fontSize: isNarrow ? '0.65rem' : undefined,
								},
							}}
						/>
					);
				})}
			</BottomNavigation>
		</Paper>
	);
};

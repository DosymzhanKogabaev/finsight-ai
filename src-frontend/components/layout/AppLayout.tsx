import { Box } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { MainRoutes } from '../../routes/routes/main';
import { ThemeLanguageSwitchers } from '../common/ThemeLanguageSwitchers';
import { BottomNav } from './BottomNav';
import { AppHeader } from './AppHeader';
import { PageContainer } from './PageContainer';

interface AppLayoutProps {
	children: ReactNode;
}

/**
 * Mobile-first responsive layout component
 *
 * This is the top-level wrapper for your entire app.
 * Individual components (AppHeader, PageContainer) handle their own max-width and centering.
 */
export const AppLayout = ({ children }: AppLayoutProps) => {
	const { t } = useTranslation();
	const location = useLocation();

	// Show bottom nav on main app pages (dashboard, transactions, goals, analytics, categories)
	const showBottomNav = [
		MainRoutes.DASHBOARD,
		MainRoutes.TRANSACTIONS,
		MainRoutes.GOALS,
		MainRoutes.ANALYTICS,
		MainRoutes.CATEGORIES,
	].includes(location.pathname as MainRoutes);

	const showHeader = !showBottomNav;

	return (
		<Box
			sx={{
				width: 'var(--xs)',
				// `100vh` on mobile browsers is computed against the viewport with
				// the address bar collapsed, so it overflows the *visible* viewport
				// while the bar is expanded, forcing a reflow/jump as the browser's
				// chrome collapses to accommodate it. `100dvh` tracks the actual
				// visible viewport instead — fall back to `100vh` where unsupported.
				minHeight: '100vh',
				'@supports (min-height: 100dvh)': {
					minHeight: '100dvh',
				},
				margin: '0 auto',
				display: 'flex',
				flexDirection: 'column',
				backgroundColor: 'background.default',
				paddingBottom: showBottomNav ? '56px' : 0, // Height of BottomNavigation
			}}
		>
			{showHeader && <AppHeader title={t('common.welcome')} rightContent={<ThemeLanguageSwitchers />} />}
			<PageContainer>{children}</PageContainer>
			{showBottomNav && <BottomNav />}
		</Box>
	);
};

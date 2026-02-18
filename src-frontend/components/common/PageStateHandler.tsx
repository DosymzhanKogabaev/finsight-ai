import { Box, CircularProgress, Typography } from '@mui/material';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { FetchInfo } from '../../redux/types';
import { FetchState } from '../../redux/types';

interface PageStateHandlerProps {
	/**
	 * Fetch info containing status and error
	 */
	fetchInfo: FetchInfo;
	/**
	 * Content to render when not loading and no error
	 */
	children: ReactNode;
	/**
	 * Optional condition to show loading state (e.g., when there's no data yet)
	 * If not provided, shows loading whenever status is LOADING
	 */
	showLoadingCondition?: boolean;
}

/**
 * Reusable component to handle loading and error states for pages
 * Shows a centered loading spinner when loading, error message on error,
 * and renders children when ready
 */
export const PageStateHandler = ({ fetchInfo, children, showLoadingCondition = true }: PageStateHandlerProps) => {
	const { t } = useTranslation();

	// Loading state
	if (fetchInfo.status === FetchState.LOADING && showLoadingCondition) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
				<CircularProgress />
			</Box>
		);
	}

	// Error state
	if (fetchInfo.status === FetchState.ERROR) {
		return (
			<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
				<Typography variant="h6" color="error">
					{fetchInfo.error?.message || t('error.generic')}
				</Typography>
			</Box>
		);
	}

	// Render children when ready
	return <>{children}</>;
};

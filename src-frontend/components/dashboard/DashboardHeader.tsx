import { Box, Card, CardContent, MenuItem, Select, Typography } from '@mui/material';
import { formatAmount, formatMonthYear } from '../../utils';
import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserAvatar } from '../common/UserAvatar';
import { MainRoutes } from '../../routes/routes';

interface MonthOption {
	value: string;
	label: string;
}

interface DashboardHeaderProps {
	totalBalance: number;
	selectedMonth: string;
	onMonthChange: (month: string) => void;
}

/**
 * Dashboard Header Component
 * Displays the title, total balance, and month selector
 * Does NOT handle API calls - that's the parent's responsibility
 */
export const DashboardHeader = ({ totalBalance, selectedMonth, onMonthChange }: DashboardHeaderProps) => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	// Generate month options (last 12 months)
	const monthOptions = useMemo((): MonthOption[] => {
		const options = [];
		const now = new Date();
		for (let i = 0; i < 12; i++) {
			const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
			const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
			const label = formatMonthYear(date);
			options.push({ value, label });
		}
		return options;
	}, []);

	return (
		<Box sx={{ mb: 2 }}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
				<Typography variant="h1">{t('dashboard.title')}</Typography>
				<UserAvatar size={56} onClick={() => navigate(MainRoutes.ACCOUNT)} />
			</Box>

			<Card elevation={2}>
				<CardContent>
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
						<Box>
							<Typography variant="body2" color="text.secondary" gutterBottom>
								{t('dashboard.totalBalance')}
							</Typography>
							<Typography variant="h3" color={totalBalance >= 0 ? 'success.main' : 'error.main'}>
								{formatAmount(totalBalance, { showSign: true })}
							</Typography>
						</Box>
						<Select
							value={selectedMonth}
							onChange={(e) => onMonthChange(e.target.value)}
							size="small"
							sx={{ minWidth: 150 }}
						>
							{monthOptions.map((option) => (
								<MenuItem key={option.value} value={option.value}>
									{option.label}
								</MenuItem>
							))}
						</Select>
					</Box>
				</CardContent>
			</Card>
		</Box>
	);
};

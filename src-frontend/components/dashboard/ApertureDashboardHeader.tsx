import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Avatar, Box, Card, CardContent, IconButton, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { formatAmount, getAvatarUrl, getInitials } from '../../utils';
import { useAppSelector } from '../../redux/hooks';
import { selectCurrentUser } from '../../redux/slices/user/userSlice';
import { MainRoutes } from '../../routes/routes';

interface ApertureDashboardHeaderProps {
	totalBalance: number;
	income: number;
	expenses: number;
	selectedMonth: string;
	onMonthChange: (month: string) => void;
}

const shiftMonth = (monthValue: string, delta: number) => {
	const [year, month] = monthValue.split('-').map(Number);
	const date = new Date(year, month - 1 + delta, 1);
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

const formatMonthLabel = (monthValue: string) => {
	const [year, month] = monthValue.split('-').map(Number);
	const date = new Date(year, month - 1, 1);
	return date.toLocaleDateString('en', { month: 'long', year: 'numeric' });
};

const getCurrentMonthValue = () => {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
};

/**
 * Aperture-skin Dashboard header: app title + user avatar, balance card
 * with income/expense pills inside it, and a chevron month navigator —
 * structurally different from the Classic DashboardHeader, not just restyled.
 */
export const ApertureDashboardHeader = ({
	totalBalance,
	income,
	expenses,
	selectedMonth,
	onMonthChange,
}: ApertureDashboardHeaderProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const currentUser = useAppSelector(selectCurrentUser);
	const isAtCurrentMonth = selectedMonth >= getCurrentMonthValue();

	return (
		<Box sx={{ mb: 2 }}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
				<Typography variant="h1">FinSight AI</Typography>
				<Avatar
					src={getAvatarUrl(currentUser?.avatar_url)}
					onClick={() => navigate(MainRoutes.ACCOUNT)}
					sx={{
						width: 36,
						height: 36,
						bgcolor: alpha(theme.palette.primary.main, 0.15),
						color: 'primary.main',
						cursor: 'pointer',
					}}
				>
					<Typography variant="body2" sx={{ fontWeight: 700 }}>
						{getInitials(currentUser?.full_name)}
					</Typography>
				</Avatar>
			</Box>

			<Card elevation={2}>
				<CardContent>
					<Typography
						variant="body2"
						color="text.secondary"
						sx={{ textTransform: 'uppercase', letterSpacing: 1, fontWeight: 600 }}
						gutterBottom
					>
						{t('dashboard.totalBalance')}
					</Typography>
					<Typography variant="h2" sx={{ fontWeight: 700, mb: 2 }}>
						{formatAmount(totalBalance, { showSign: true })}
					</Typography>

					<Box sx={{ display: 'flex', gap: 1.5 }}>
						<Box
							sx={{
								flex: 1,
								borderRadius: 3,
								bgcolor: alpha(theme.palette.success.main, 0.12),
								px: 2,
								py: 1.25,
							}}
						>
							<Typography variant="body1" sx={{ fontWeight: 700, color: 'success.main' }}>
								+{formatAmount(income)}
							</Typography>
							<Typography variant="body2" color="text.secondary">
								{t('dashboard.income')}
							</Typography>
						</Box>
						<Box
							sx={{
								flex: 1,
								borderRadius: 3,
								bgcolor: alpha(theme.palette.text.secondary, 0.1),
								px: 2,
								py: 1.25,
							}}
						>
							<Typography variant="body1" sx={{ fontWeight: 700 }}>
								-{formatAmount(expenses)}
							</Typography>
							<Typography variant="body2" color="text.secondary">
								{t('dashboard.expenses')}
							</Typography>
						</Box>
					</Box>
				</CardContent>
			</Card>

			<Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mt: 1.5 }}>
				<IconButton size="small" onClick={() => onMonthChange(shiftMonth(selectedMonth, -1))}>
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="body1" sx={{ fontWeight: 600, minWidth: 140, textAlign: 'center' }}>
					{formatMonthLabel(selectedMonth)}
				</Typography>
				<IconButton
					size="small"
					disabled={isAtCurrentMonth}
					onClick={() => onMonthChange(shiftMonth(selectedMonth, 1))}
				>
					<ChevronRightIcon />
				</IconButton>
			</Box>
		</Box>
	);
};

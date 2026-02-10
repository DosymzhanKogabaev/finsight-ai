import { TransactionResponse } from '@/shared';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
	Avatar,
	Box,
	Card,
	CardContent,
	Divider,
	List,
	ListItem,
	ListItemAvatar,
	ListItemText,
	Typography,
	useTheme,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MainRoutes } from '../../routes/routes/main';
import { formatTransactionAmount, getCategoryIconComponent } from '../../utils';

interface RecentTransactionsProps {
	transactions: TransactionResponse[];
	currency?: string;
}

/**
 * Recent Transactions Component
 * Displays a list of recent transactions with category icons, amounts, and dates
 */
export const RecentTransactions = ({ transactions, currency = '₸' }: RecentTransactionsProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();

	const formatTitle = (transaction: TransactionResponse) => {
		const MAX_LENGTH = 40;
		const base = transaction.title;

		if (base.length <= MAX_LENGTH) {
			return base;
		}

		return `${base.slice(0, MAX_LENGTH - 1)}…`;
	};

	const formatDate = (timestamp: number) => {
		const date = new Date(timestamp * 1000);
		const month = date.toLocaleDateString('en', { month: 'short' });
		const day = date.getDate();
		return `${month} ${day}`;
	};

	const handleViewAll = () => {
		navigate(MainRoutes.TRANSACTIONS);
	};

	if (transactions.length === 0) {
		return (
			<Card elevation={4}>
				<CardContent>
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
						<Typography variant="h4">{t('dashboard.recentTransactions')}</Typography>
					</Box>
					<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
						{t('dashboard.noTransactions')}
					</Typography>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card elevation={4}>
			<CardContent>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
					<Typography variant="h4">{t('dashboard.recentTransactions')}</Typography>
					<Box
						onClick={handleViewAll}
						sx={{
							display: 'flex',
							alignItems: 'center',
							cursor: 'pointer',
							color: 'primary.main',
							'&:hover': {
								opacity: 0.8,
							},
						}}
					>
						<Typography variant="body2">
							{t('dashboard.viewAll')}
						</Typography>
						<ChevronRightIcon sx={{ fontSize: 20 }} />
					</Box>
				</Box>

				<List sx={{ p: 0 }}>
					{transactions.map((transaction, index) => {
						const isLast = index === transactions.length - 1;
						const isIncome = transaction.category.type === 'income';
						const IconComponent = getCategoryIconComponent(
							transaction.category.icon,
							transaction.category.type
						);

						return (
							<Box key={transaction.id}>
								<ListItem sx={{ px: 0, py: 1.5 }}>
									<ListItemAvatar>
										<Avatar
											sx={{
												bgcolor: transaction.category.color || theme.palette.primary.main,
												width: 44,
												height: 44,
											}}
										>
											<IconComponent sx={{ fontSize: 24 }} />
										</Avatar>
									</ListItemAvatar>
									<ListItemText
										primary={
											<Typography variant="body1">
												{formatTitle(transaction)}
											</Typography>
										}
										secondary={
											<Typography variant="body2" color="text.secondary">
												{transaction.category.name}
											</Typography>
										}
									/>
									<Box sx={{ textAlign: 'right' }}>
										<Typography
											variant="body1"
											sx={{
												color: isIncome ? 'success.main' : 'text.primary',
											}}
										>
											{formatTransactionAmount(transaction.amount, transaction.category.type, currency)}
										</Typography>
										<Typography variant="body2" color="text.secondary">
											{formatDate(transaction.occurred_at)}
										</Typography>
									</Box>
								</ListItem>
								{!isLast && <Divider />}
							</Box>
						);
					})}
				</List>
			</CardContent>
		</Card>
	);
};

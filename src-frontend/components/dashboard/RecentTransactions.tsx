import { TransactionResponse } from '@/shared';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, Card, CardContent, Divider, List, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MainRoutes } from '../../routes/routes/main';
import { TransactionCard } from '../common/TransactionCard';

interface RecentTransactionsProps {
	transactions: TransactionResponse[];
	/**
	 * Currency code (e.g., "KZT", "USD") or symbol (e.g., "₸", "$")
	 * If not provided, uses currency from each transaction
	 */
	currency?: string;
}

/**
 * Recent Transactions Component
 * Displays a list of recent transactions with category icons, amounts, and dates
 */
export const RecentTransactions = ({ transactions, currency }: RecentTransactionsProps) => {
	const { t } = useTranslation();
	const navigate = useNavigate();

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

						return (
							<Box key={transaction.id}>
								<TransactionCard
									transaction={transaction}
									currency={currency}
									rightLabel={formatDate(transaction.occurred_at)}
									listItemProps={{ sx: { px: 0, py: 1.5 } }}
								/>
								{!isLast && <Divider />}
							</Box>
						);
					})}
				</List>
			</CardContent>
		</Card>
	);
};

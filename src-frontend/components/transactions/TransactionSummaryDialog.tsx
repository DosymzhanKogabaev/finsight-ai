import CloseIcon from '@mui/icons-material/Close';
import { Avatar, Box, Dialog, DialogContent, Divider, IconButton, List, ListItem, ListItemAvatar, ListItemText, Typography, useTheme } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TransactionResponse } from '@/shared';
import { getCategoryIconComponent } from '../../utils/categoryIcons';
import { formatAmount } from '../../utils/formatAmount';

interface CategoryTotal {
	categoryId: number;
	categoryName: string;
	categoryIcon: string | null;
	categoryColor: string | null;
	categoryType: 'income' | 'expense' | 'goal_contribution';
	total: number;
	currency: string;
}

interface TransactionSummaryDialogProps {
	open: boolean;
	onClose: () => void;
	transactions: TransactionResponse[];
}

export const TransactionSummaryDialog = ({ open, onClose, transactions }: TransactionSummaryDialogProps) => {
	const { t } = useTranslation();
	const theme = useTheme();

	const { incomeByCategory, expenseByCategory } = useMemo(() => {
		const incomeMap = new Map<number, CategoryTotal>();
		const expenseMap = new Map<number, CategoryTotal>();

		for (const tx of transactions) {
			if (!tx.category) continue;
			// Goal contributions are savings, not spend/earn — excluded from this summary.
			if (tx.category.type === 'goal_contribution') continue;
			const map = tx.category.type === 'income' ? incomeMap : expenseMap;
			const existing = map.get(tx.category_id);
			if (existing) {
				existing.total += tx.amount;
			} else {
				map.set(tx.category_id, {
					categoryId: tx.category_id,
					categoryName: tx.category.name,
					categoryIcon: tx.category.icon ?? null,
					categoryColor: tx.category.color ?? null,
					categoryType: tx.category.type,
					total: tx.amount,
					currency: tx.currency,
				});
			}
		}

		return {
			incomeByCategory: Array.from(incomeMap.values()).sort((a, b) => b.total - a.total),
			expenseByCategory: Array.from(expenseMap.values()).sort((a, b) => b.total - a.total),
		};
	}, [transactions]);

	const renderSection = (title: string, categories: CategoryTotal[], amountColor: string) => {
		if (categories.length === 0) return null;

		return (
			<Box>
				<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
					{title}
				</Typography>
				<List sx={{ p: 0 }}>
					{categories.map((cat, index) => {
						const IconComponent = getCategoryIconComponent(cat.categoryIcon, cat.categoryType);
						const isLast = index === categories.length - 1;
						return (
							<Box key={cat.categoryId}>
								<ListItem sx={{ px: 0, py: 1 }}>
									<ListItemAvatar>
										<Avatar
											sx={{
												bgcolor: cat.categoryColor || theme.palette.primary.main,
												width: 40,
												height: 40,
											}}
										>
											<IconComponent sx={{ fontSize: 22 }} />
										</Avatar>
									</ListItemAvatar>
									<ListItemText
										primary={
											<Typography variant="body1" color="text.primary">
												{cat.categoryName}
											</Typography>
										}
									/>
									<Typography variant="body1" fontWeight={600} sx={{ color: amountColor }}>
										{formatAmount(cat.total, { currency: cat.currency })}
									</Typography>
								</ListItem>
								{!isLast && <Divider />}
							</Box>
						);
					})}
				</List>
			</Box>
		);
	};

	return (
		<Dialog open={open} onClose={onClose} fullScreen>
			<DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Typography variant="h1">{t('transactions.periodSummary')}</Typography>
					<IconButton onClick={onClose}>
						<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
					</IconButton>
				</Box>

				{renderSection(
					t('transactions.incomeBreakdown'),
					incomeByCategory,
					theme.palette.success.main,
				)}

				{incomeByCategory.length > 0 && expenseByCategory.length > 0 && <Divider />}

				{renderSection(
					t('transactions.expenseBreakdown'),
					expenseByCategory,
					theme.palette.text.primary,
				)}

				{incomeByCategory.length === 0 && expenseByCategory.length === 0 && (
					<Typography variant="body2" color="text.secondary">
						{t('dashboard.noTransactions')}
					</Typography>
				)}
			</DialogContent>
		</Dialog>
	);
};

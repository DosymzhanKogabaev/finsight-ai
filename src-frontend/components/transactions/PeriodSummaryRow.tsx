import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import EqualizerOutlinedIcon from '@mui/icons-material/EqualizerOutlined';
import { Box, Typography } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TransactionResponse } from '@/shared';
import { useMemo } from 'react';
import { formatAmount } from '../../utils/formatAmount';
import { TransactionSummaryDialog } from './TransactionSummaryDialog';

interface PeriodSummaryRowProps {
	transactions: TransactionResponse[];
}

export const PeriodSummaryRow = ({ transactions }: PeriodSummaryRowProps) => {
	const { t } = useTranslation();
	const [dialogOpen, setDialogOpen] = useState(false);

	const { totalIncome, totalExpense, defaultCurrency } = useMemo(() => {
		let totalIncome = 0;
		let totalExpense = 0;
		let defaultCurrency = 'KZT';

		for (const tx of transactions) {
			if (!tx.category) continue;
			// Goal contributions are savings, not spend/earn — excluded from this summary.
			if (tx.category.type === 'goal_contribution') continue;
			if (tx.category.type === 'income') {
				totalIncome += tx.amount;
			} else {
				totalExpense += tx.amount;
			}
			defaultCurrency = tx.currency;
		}

		return { totalIncome, totalExpense, defaultCurrency };
	}, [transactions]);

	return (
		<>
			<Box
				onClick={() => setDialogOpen(true)}
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 1.5,
					px: 2,
					py: 1.5,
					cursor: 'pointer',
					'&:hover': { bgcolor: 'action.hover' },
				}}
			>
				<EqualizerOutlinedIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
				<Typography variant="body2" color="text.primary" sx={{ flex: 1 }}>
					{t('transactions.periodSummary')}
				</Typography>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 0, flexDirection: 'column' }}>
					<Typography variant="body2" color="success.main" fontWeight={600}>
						+{formatAmount(totalIncome, { currency: defaultCurrency })}
					</Typography>
					<Typography variant="body2" color="text.primary" fontWeight={600}>
						-{formatAmount(totalExpense, { currency: defaultCurrency })}
					</Typography>
				</Box>
				<ChevronRightIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
			</Box>

			<TransactionSummaryDialog
				open={dialogOpen}
				onClose={() => setDialogOpen(false)}
				transactions={transactions}
			/>
		</>
	);
};

import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Card, CardContent, Divider } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { TransactionResponse } from '@/shared';
import { DateRange, DateRangePicker } from '../common/DateRangePicker';
import { PillToggleGroup } from '../common/PillToggleGroup';
import { PeriodSummaryRow } from './PeriodSummaryRow';

type TransactionTypeFilter = 'all' | 'income' | 'expense';

interface TransactionsTopComponentProps {
	typeFilter: TransactionTypeFilter;
	setTypeFilter: (value: TransactionTypeFilter) => void;
	dateRange: DateRange;
	setDateRange: (value: DateRange) => void;
	setIsCreateOpen: (value: boolean) => void;
	transactions: TransactionResponse[];
}

export const TransactionsTopComponent = ({
	typeFilter,
	setTypeFilter,
	dateRange,
	setDateRange,
	setIsCreateOpen,
	transactions,
}: TransactionsTopComponentProps) => {
	const { t } = useTranslation();

	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
				<Box
					sx={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 1,
						px: 2,
						py: 1.5,
					}}
				>
					<PillToggleGroup
						options={['all', 'income', 'expense'] as TransactionTypeFilter[]}
						value={typeFilter}
						onChange={setTypeFilter}
						gap={0}
						px={1}
					/>
					<Button
						variant="contained"
						color="primary"
						onClick={() => setIsCreateOpen(true)}
						sx={{ flex: 1, py: 0 }}
					>
						<AddIcon sx={{ fontSize: 16, fontWeight: 600 }} />
						{t('transactions.transaction')}
					</Button>
				</Box>
				<Divider />
				<DateRangePicker value={dateRange} onChange={setDateRange} borderless />
				<Divider />
				<PeriodSummaryRow transactions={transactions} />
			</CardContent>
		</Card>
	);
};

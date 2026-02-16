import { Box, Button, Card, CardContent } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { DateRange, DateRangePicker } from '../common/DateRangePicker';
import { PillToggleGroup } from '../common/PillToggleGroup';
import AddIcon from '@mui/icons-material/Add';

type TransactionTypeFilter = 'all' | 'income' | 'expense';

interface TransactionsTopComponentProps {
	typeFilter: TransactionTypeFilter;
	setTypeFilter: (value: TransactionTypeFilter) => void;
	dateRange: DateRange;
	setDateRange: (value: DateRange) => void;
	setIsCreateOpen: (value: boolean) => void;
}

export const TransactionsTopComponent = ({
	typeFilter,
	setTypeFilter,
	dateRange,
	setDateRange,
	setIsCreateOpen,
}: TransactionsTopComponentProps) => {
	const { t } = useTranslation();

	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, gap: 1 }}>
					<PillToggleGroup
						options={['all', 'income', 'expense'] as TransactionTypeFilter[]}
						value={typeFilter}
						onChange={setTypeFilter}
						gap={0}
						px={1}
					/>
					<Button variant="contained" color="primary" onClick={() => setIsCreateOpen(true)} sx={{ flex: 1, py: 0 }}>
						<AddIcon sx={{ fontSize: 16, fontWeight: 600 }} />
						{t('transactions.transaction')}
					</Button>
				</Box>
				<DateRangePicker value={dateRange} onChange={setDateRange} />
			</CardContent>
		</Card>
	);
};

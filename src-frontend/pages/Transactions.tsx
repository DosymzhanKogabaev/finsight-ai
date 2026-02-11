import {
	Box,
	Button,
	Card,
	CardContent,
	CircularProgress,
	Divider,
	List,
	ToggleButton,
	ToggleButtonGroup,
	Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TransactionResponse } from '@/shared';
import { CreateTransactionModal } from '../components/dashboard/CreateTransactionModal';
import { TransactionCard } from '../components/common/TransactionCard';
import { DateRangePicker, type DateRange } from '../components/common/DateRangePicker';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
	clearTransactions,
	selectGetTransactionsInfo,
	selectNextCursor,
	selectTransactions,
} from '../redux/slices/transactions/transactionsSlice';
import { getTransactions } from '../redux/slices/transactions/asyncReducers';
import { FetchState } from '../redux/types';

type TransactionTypeFilter = 'all' | 'income' | 'expense';

type TransactionDayGroup = {
	key: string;
	label: string;
	transactions: TransactionResponse[];
};

const getDefaultDateRange = (): DateRange => {
	const now = new Date();
	const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
	const from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate(), 0, 0, 0);
	return { from, to };
};

const dateRangeToUnix = (range: DateRange) => {
	return {
		from: Math.floor(range.from.getTime() / 1000),
		to: Math.floor(range.to.getTime() / 1000),
	};
};

export const Transactions = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const transactions = useAppSelector(selectTransactions);
	const nextCursor = useAppSelector(selectNextCursor);
	const info = useAppSelector(selectGetTransactionsInfo);

	const [typeFilter, setTypeFilter] = useState<TransactionTypeFilter>('all');
	const [dateRange, setDateRange] = useState<DateRange>(getDefaultDateRange);
	const [isCreateOpen, setIsCreateOpen] = useState(false);

	useEffect(() => {
		const { from, to } = dateRangeToUnix(dateRange);

		dispatch(clearTransactions());
		dispatch(
			getTransactions({
				from,
				to,
				type: typeFilter === 'all' ? undefined : typeFilter,
				limit: 20,
			}),
		);
	}, [dispatch, dateRange, typeFilter]);

	const handleLoadMore = () => {
		if (!nextCursor || info.status === FetchState.LOADING) return;

		const { from, to } = dateRangeToUnix(dateRange);

		dispatch(
			getTransactions({
				from,
				to,
				type: typeFilter === 'all' ? undefined : typeFilter,
				limit: 20,
				cursor: nextCursor,
			}),
		);
	};

	const groups: TransactionDayGroup[] = useMemo(() => {
		if (!transactions.length) return [];

		const formatter = new Intl.DateTimeFormat('en', {
			month: 'long',
			day: 'numeric',
			year: 'numeric',
		});

		const today = new Date();
		const todayKey = today.toISOString().slice(0, 10);
		const yesterday = new Date(today);
		yesterday.setDate(today.getDate() - 1);
		const yesterdayKey = yesterday.toISOString().slice(0, 10);

		const map = new Map<string, TransactionDayGroup>();

		for (const tx of transactions) {
			const date = new Date(tx.occurred_at * 1000);
			const key = date.toISOString().slice(0, 10);

			let label = formatter.format(date);
			if (key === todayKey) {
				label = `${t('common.today', { defaultValue: 'Today' })}, ${label}`;
			} else if (key === yesterdayKey) {
				label = `${t('common.yesterday', { defaultValue: 'Yesterday' })}, ${label}`;
			}

			if (!map.has(key)) {
				map.set(key, { key, label, transactions: [] });
			}
			map.get(key)!.transactions.push(tx);
		}

		return Array.from(map.values()).sort((a, b) => (a.key < b.key ? 1 : -1));
	}, [transactions, t]);

	const isLoading = info.status === FetchState.LOADING && !transactions.length;

	const handleTypeFilterChange = (_event: any, value: TransactionTypeFilter | null) => {
		if (!value) return;
		setTypeFilter(value);
	};

	const handleCloseCreate = () => {
		setIsCreateOpen(false);
	};

	const handleCreated = () => {
		const { from, to } = dateRangeToUnix(dateRange);

		dispatch(clearTransactions());
		dispatch(
			getTransactions({
				from,
				to,
				type: typeFilter === 'all' ? undefined : typeFilter,
				limit: 20,
			}),
		);
	};

	const renderTransactionTime = (timestamp: number) => {
		const date = new Date(timestamp * 1000);
		return date.toLocaleTimeString('en', {
			hour: 'numeric',
			minute: '2-digit',
		});
	};

	return (
		<>
			<Box
				sx={{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					mb: 2,
				}}
			>
				<Typography variant="h1">{t('transactions.title')}</Typography>
				{/* <Button variant="contained" startIcon={<AddIcon />} onClick={handleOpenCreate} size="small">
					{t('dashboard.addTransaction')}
				</Button> */}
			</Box>

			<Card elevation={2} sx={{ mb: 2 }}>
				<CardContent>
					<Box
						sx={{
							display: 'flex',
							flexDirection: { xs: 'column', sm: 'row' },
							gap: 2,
							alignItems: { xs: 'stretch', sm: 'center' },
							justifyContent: 'space-between',
						}}
					>
						<ToggleButtonGroup
							color="primary"
							exclusive
							value={typeFilter}
							onChange={handleTypeFilterChange}
							size="small"
						>
							<ToggleButton value="all">{t('transactions.all')}</ToggleButton>
							<ToggleButton value="income">{t('transactions.income')}</ToggleButton>
							<ToggleButton value="expense">{t('transactions.expense')}</ToggleButton>
						</ToggleButtonGroup>

						<DateRangePicker value={dateRange} onChange={setDateRange} />
					</Box>
				</CardContent>
			</Card>

			{isLoading && (
				<Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
					<CircularProgress />
				</Box>
			)}

			{!isLoading && !transactions.length && (
				<Card elevation={2}>
					<CardContent>
						<Typography variant="body2" color="text.secondary">
							{t('dashboard.noTransactions')}
						</Typography>
					</CardContent>
				</Card>
			)}

			{groups.map((group) => (
				<Box key={group.key} sx={{ mb: 2 }}>
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, textTransform: 'uppercase' }}>
						{group.label}
					</Typography>
					<Card elevation={2}>
						<CardContent sx={{ p: 0, ':last-child': { pb: 0 } }}>
							<List sx={{ p: 0 }}>
								{group.transactions.map((transaction, index) => {
									const isLast = index === group.transactions.length - 1;

									return (
										<Box key={transaction.id}>
											<TransactionCard
												transaction={transaction}
												currency={transaction.currency}
												rightLabel={renderTransactionTime(transaction.occurred_at)}
												listItemProps={{ sx: { px: 2, py: 1.5 } }}
											/>
											{!isLast && <Divider />}
										</Box>
									);
								})}
							</List>
						</CardContent>
					</Card>
				</Box>
			))}

			{nextCursor && transactions.length > 0 && (
				<Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
					<Button variant="outlined" onClick={handleLoadMore} disabled={info.status === FetchState.LOADING}>
						{t('common.next')}
					</Button>
				</Box>
			)}

			<CreateTransactionModal open={isCreateOpen} onClose={handleCloseCreate} onCreated={handleCreated} />
		</>
	);
};

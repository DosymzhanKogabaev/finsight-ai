import { Box, Button, Card, CardContent, CircularProgress, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CreateTransactionModal } from '../components/common/CreateTransactionModal';
import { type DateRange } from '../components/common/DateRangePicker';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import {
	clearTransactions,
	selectGetTransactionsInfo,
	selectNextCursor,
	selectTransactions,
} from '../redux/slices/transactions/transactionsSlice';
import { getTransactions } from '../redux/slices/transactions/asyncReducers';
import { FetchState } from '../redux/types';
import { TransactionsTopComponent } from '../components/transactions/TransactionsTopComponent';
import { TransactionGroups } from '../components/transactions/TransactionGroups';

type TransactionTypeFilter = 'all' | 'income' | 'expense';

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

	const isLoading = info.status === FetchState.LOADING && !transactions.length;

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
			</Box>

			<TransactionsTopComponent
				typeFilter={typeFilter}
				setTypeFilter={setTypeFilter}
				dateRange={dateRange}
				setDateRange={setDateRange}
				setIsCreateOpen={setIsCreateOpen}
			/>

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

			<TransactionGroups transactions={transactions} />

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

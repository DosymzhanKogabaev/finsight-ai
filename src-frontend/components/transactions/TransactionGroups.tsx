import { TransactionResponse } from '@/shared';
import { Box, Card, CardContent, Typography, Divider, List } from '@mui/material';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TransactionCard } from '../common/TransactionCard';

type TransactionDayGroup = {
	key: string;
	label: string;
	transactions: TransactionResponse[];
};

interface TransactionGroupsProps {
	transactions: TransactionResponse[];
	onTransactionClick?: (transaction: TransactionResponse) => void;
}

export const TransactionGroups = ({ transactions, onTransactionClick }: TransactionGroupsProps) => {
	const { t } = useTranslation();

	const renderTransactionTime = (timestamp: number) => {
		const date = new Date(timestamp * 1000);
		return date.toLocaleTimeString('en', {
			hour: 'numeric',
			minute: '2-digit',
		});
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

	return (
		<>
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
												onClick={onTransactionClick ? () => onTransactionClick(transaction) : undefined}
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
		</>
	);
};

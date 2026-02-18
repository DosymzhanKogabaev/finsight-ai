import { TransactionResponse } from '@/shared';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
	Box,
	Button,
	Dialog,
	DialogActions,
	DialogContent,
	DialogTitle,
	MenuItem,
	TextField,
	Typography,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getCategories } from '../../redux/slices/categories/asyncReducers';
import { selectCategories, selectGetCategoriesInfo } from '../../redux/slices/categories/categoriesSlice';
import { createTransaction, updateTransaction } from '../../redux/slices/transactions/asyncReducers';
import {
	selectCreateTransactionInfo,
	selectUpdateTransactionInfo,
} from '../../redux/slices/transactions/transactionsSlice';
import { FetchState } from '../../redux/types';
import { getErrorMessage } from '../../utils/errorHandler';
import { PillToggleGroup } from './PillToggleGroup';

type TransactionType = 'income' | 'expense';

interface CreateOrUpdateTransactionModalProps {
	open: boolean;
	onClose: () => void;
	onCreated?: () => void | Promise<void>;
	onUpdated?: () => void | Promise<void>;
	transaction?: TransactionResponse | null; // If provided, modal is in update mode
}

const getTodayString = () => {
	const today = new Date();
	const year = today.getFullYear();
	const month = String(today.getMonth() + 1).padStart(2, '0');
	const day = String(today.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

const unixToDateString = (timestamp: number) => {
	const date = new Date(timestamp * 1000);
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

const formatAmountFromMinorUnits = (amountInMinorUnits: number) => {
	return (amountInMinorUnits / 100).toString();
};

export const CreateOrUpdateTransactionModal = ({
	open,
	onClose,
	onCreated,
	onUpdated,
	transaction,
}: CreateOrUpdateTransactionModalProps) => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const TITLE_MAX_LENGTH = 60;
	const DESCRIPTION_MAX_LENGTH = 200;

	const categories = useAppSelector(selectCategories);
	const categoriesInfo = useAppSelector(selectGetCategoriesInfo);
	const createInfo = useAppSelector(selectCreateTransactionInfo);
	const updateInfo = useAppSelector(selectUpdateTransactionInfo);

	const isUpdateMode = !!transaction;
	const isSubmitting = isUpdateMode
		? updateInfo.status === FetchState.LOADING
		: createInfo.status === FetchState.LOADING;

	const [type, setType] = useState<TransactionType>('expense');
	const [categoryId, setCategoryId] = useState<number | ''>('');
	const [amount, setAmount] = useState('');
	const [date, setDate] = useState(getTodayString);
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [formError, setFormError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<{ title?: string; category?: string; amount?: string }>({});

	const filteredCategories = useMemo(() => categories.filter((category) => category.type === type), [categories, type]);

	useEffect(() => {
		if (!open) return;

		if (isUpdateMode && transaction) {
			// Pre-populate form with transaction data
			const categoryType = transaction.category?.type || 'expense';
			setType(categoryType);
			setCategoryId(transaction.category_id);
			setAmount(formatAmountFromMinorUnits(transaction.amount));
			setDate(unixToDateString(transaction.occurred_at));
			setTitle(transaction.title);
			setDescription(transaction.description || '');
		} else {
			// Reset form for create mode
			setType('expense');
			setCategoryId('');
			setAmount('');
			setDate(getTodayString());
			setTitle('');
			setDescription('');
		}

		setFormError(null);
		setFieldErrors({});

		// Load categories if not loaded yet
		if (!categories.length && categoriesInfo.status === FetchState.IDLE) {
			dispatch(getCategories());
		}
	}, [open, isUpdateMode, transaction, categories.length, categoriesInfo.status, dispatch]);

	const handleTypeChange = (newType: TransactionType) => {
		setType(newType);
		// Reset selected category when switching type (only in create mode)
		if (!isUpdateMode) {
			setCategoryId('');
		} else {
			// In update mode, if current category doesn't match new type, reset it
			const currentCategory = categories.find((c) => c.id === categoryId);
			if (currentCategory && currentCategory.type !== newType) {
				setCategoryId('');
			}
		}
	};

	const validate = () => {
		const errors: { title?: string; category?: string; amount?: string } = {};

		if (!title.trim()) {
			errors.title = t('validation.required');
		}

		if (!categoryId) {
			errors.category = t('validation.required');
		}

		const numericAmount = parseFloat(amount.replace(',', '.'));
		if (!amount || Number.isNaN(numericAmount) || numericAmount <= 0) {
			errors.amount = t('validation.required');
		}

		setFieldErrors(errors);
		return Object.keys(errors).length === 0;
	};

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setFormError(null);

		if (!validate()) {
			return;
		}

		const numericAmount = parseFloat(amount.replace(',', '.'));
		const amountInMinorUnits = Math.round(numericAmount * 100);
		const occurredAt = Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000);

		try {
			if (isUpdateMode && transaction) {
				// Update existing transaction
				const updateData: {
					category_id?: number;
					amount?: number;
					occurred_at?: number;
					title?: string;
					description?: string;
				} = {};

				// Only include fields that have changed
				if (transaction.category_id !== categoryId) {
					updateData.category_id = categoryId as number;
				}
				if (transaction.amount !== amountInMinorUnits) {
					updateData.amount = amountInMinorUnits;
				}
				if (transaction.occurred_at !== occurredAt) {
					updateData.occurred_at = occurredAt;
				}
				if (transaction.title !== title.trim()) {
					updateData.title = title.trim();
				}
				if ((transaction.description || '') !== description) {
					updateData.description = description || undefined;
				}

				// Only update if there are changes
				if (Object.keys(updateData).length > 0) {
					await dispatch(
						updateTransaction({
							id: transaction.id,
							body: updateData,
						}),
					).unwrap();

					if (onUpdated) {
						await onUpdated();
					}
				}
			} else {
				// Create new transaction
				await dispatch(
					createTransaction({
						category_id: categoryId as number,
						amount: amountInMinorUnits,
						occurred_at: occurredAt,
						title: title.trim(),
						description: description || undefined,
					}),
				).unwrap();

				if (onCreated) {
					await onCreated();
				}
			}

			onClose();
		} catch (error: any) {
			setFormError(getErrorMessage(error));
		}
	};

	const handleClose = () => {
		if (isSubmitting) return;
		onClose();
	};

	const modalTitle = isUpdateMode
		? t('transactions.update', { defaultValue: 'Update Transaction' })
		: t('transactions.create');

	return (
		<Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
			<form onSubmit={handleSubmit} noValidate>
				<DialogTitle variant="h1">{modalTitle}</DialogTitle>
				<DialogContent>
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
						<TextField
							fullWidth
							label={t('transactions.name')}
							margin="normal"
							value={title}
							onChange={(event) => setTitle(event.target.value.slice(0, TITLE_MAX_LENGTH))}
							inputProps={{ maxLength: TITLE_MAX_LENGTH }}
							helperText={fieldErrors.title || `${title.length}/${TITLE_MAX_LENGTH}`}
							error={!!fieldErrors.title}
							sx={{ m: 0 }}
						/>

						<PillToggleGroup
							options={['income', 'expense']}
							value={type}
							onChange={handleTypeChange}
							fullWidth
							gap={0}
							py={1}
						/>

						<TextField
							select
							fullWidth
							label={t('transactions.category')}
							value={categoryId}
							onChange={(event) => setCategoryId(event.target.value === '' ? '' : Number(event.target.value))}
							margin="normal"
							error={!!fieldErrors.category}
							helperText={fieldErrors.category}
							disabled={categoriesInfo.status === FetchState.LOADING && !categories.length}
							sx={{ m: 0 }}
						>
							{filteredCategories.map((category) => (
								<MenuItem key={category.id} value={category.id}>
									{category.name}
								</MenuItem>
							))}
						</TextField>

						<TextField
							fullWidth
							label={t('transactions.amount')}
							value={amount}
							onChange={(event) => setAmount(event.target.value)}
							margin="normal"
							type="number"
							slotProps={{ htmlInput: { step: '0.01', min: '0' } }}
							error={!!fieldErrors.amount}
							helperText={fieldErrors.amount}
							sx={{ m: 0 }}
						/>

						<TextField
							fullWidth
							label={t('transactions.date')}
							type="date"
							margin="normal"
							value={date}
							onChange={(event) => setDate(event.target.value)}
							slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: new Date().toISOString().split('T')[0] } }}
							sx={{
								m: 0,
							}}
						/>

						<TextField
							fullWidth
							label={t('transactions.description')}
							margin="normal"
							value={description}
							onChange={(event) => setDescription(event.target.value.slice(0, DESCRIPTION_MAX_LENGTH))}
							multiline
							minRows={2}
							slotProps={{ htmlInput: { maxLength: DESCRIPTION_MAX_LENGTH } }}
							helperText={`${description.length}/${DESCRIPTION_MAX_LENGTH}`}
							sx={{ m: 0 }}
						/>

						{formError && (
							<Typography variant="body2" color="error" sx={{ mt: 1 }}>
								{formError}
							</Typography>
						)}
					</Box>
				</DialogContent>
				<DialogActions sx={{ px: 3, pb: 2 }}>
					<Button onClick={handleClose} color="inherit" disabled={isSubmitting}>
						{t('common.cancel')}
					</Button>
					<Button type="submit" variant="contained" color="primary" disabled={isSubmitting}>
						{t('common.save')}
					</Button>
				</DialogActions>
			</form>
		</Dialog>
	);
};

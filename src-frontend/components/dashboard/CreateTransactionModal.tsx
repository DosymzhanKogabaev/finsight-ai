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
	ToggleButton,
	ToggleButtonGroup,
	Typography,
	useTheme,
} from '@mui/material';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getCategories } from '../../redux/slices/categories/asyncReducers';
import { selectCategories, selectGetCategoriesInfo } from '../../redux/slices/categories/categoriesSlice';
import { createTransaction } from '../../redux/slices/transactions/asyncReducers';
import { selectCreateTransactionInfo } from '../../redux/slices/transactions/transactionsSlice';
import { FetchState } from '../../redux/types';
import { getErrorMessage } from '../../utils/errorHandler';

type TransactionType = 'income' | 'expense';

interface CreateTransactionModalProps {
	open: boolean;
	onClose: () => void;
	onCreated?: () => void;
}

const getTodayString = () => {
	const today = new Date();
	const year = today.getFullYear();
	const month = String(today.getMonth() + 1).padStart(2, '0');
	const day = String(today.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

export const CreateTransactionModal = ({ open, onClose, onCreated }: CreateTransactionModalProps) => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();
	const theme = useTheme();

	const TITLE_MAX_LENGTH = 60;
	const DESCRIPTION_MAX_LENGTH = 200;

	const categories = useAppSelector(selectCategories);
	const categoriesInfo = useAppSelector(selectGetCategoriesInfo);
	const createInfo = useAppSelector(selectCreateTransactionInfo);

	const [type, setType] = useState<TransactionType>('expense');
	const [categoryId, setCategoryId] = useState<number | ''>('');
	const [amount, setAmount] = useState('');
	const [date, setDate] = useState(getTodayString);
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [formError, setFormError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<{ title?: string; category?: string; amount?: string }>({});

	const isSubmitting = createInfo.status === FetchState.LOADING;

	const filteredCategories = useMemo(() => categories.filter((category) => category.type === type), [categories, type]);

	useEffect(() => {
		if (!open) return;

		// Reset form when modal opens
		setType('expense');
		setCategoryId('');
		setAmount('');
		setDate(getTodayString());
		setTitle('');
		setDescription('');
		setFormError(null);
		setFieldErrors({});

		// Load categories if not loaded yet
		if (!categories.length && categoriesInfo.status === FetchState.IDLE) {
			dispatch(getCategories());
		}
	}, [open, categories.length, categoriesInfo.status, dispatch]);

	const handleTypeChange = (_event: any, newType: TransactionType | null) => {
		if (!newType) return;
		setType(newType);
		// Reset selected category when switching type
		setCategoryId('');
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
				onCreated();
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

	return (
		<Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
			<form onSubmit={handleSubmit} noValidate>
				<DialogTitle variant="h1">{t('transactions.create')}</DialogTitle>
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

						<Box>
							{/* <Typography variant="caption" color="text.secondary" component="div">
								{t('categories.type')}
							</Typography> */}
							<ToggleButtonGroup
								color="primary"
								exclusive
								value={type}
								onChange={handleTypeChange}
								size="small"
								sx={{ width: '100%' }}
							>
								<ToggleButton value="income" sx={{ width: '100%' }}>
									{t('transactions.income')}
								</ToggleButton>
								<ToggleButton value="expense" sx={{ width: '100%' }}>
									{t('transactions.expense')}
								</ToggleButton>
							</ToggleButtonGroup>
						</Box>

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
								'& .MuiInputBase-input::-webkit-calendar-picker-indicator': {
									filter: theme.palette.mode === 'dark' ? 'invert(1)' : 'none',
								},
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

import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { TransactionResponse } from '@/shared';
import {
	Avatar,
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	Divider,
	IconButton,
	InputAdornment,
	TextField,
	Typography,
	useTheme,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getCategories } from '../../redux/slices/categories/asyncReducers';
import { selectCategories, selectGetCategoriesInfo } from '../../redux/slices/categories/categoriesSlice';
import { getGoals } from '../../redux/slices/goals/asyncReducers';
import { selectGetGoalsInfo, selectGoals } from '../../redux/slices/goals/goalsSlice';
import { createTransaction, deleteTransaction, updateTransaction } from '../../redux/slices/transactions/asyncReducers';
import {
	selectCreateTransactionInfo,
	selectDeleteTransactionInfo,
	selectUpdateTransactionInfo,
} from '../../redux/slices/transactions/transactionsSlice';
import { FetchState } from '../../redux/types';
import { getErrorMessage } from '../../utils/errorHandler';
import { getCategoryIconComponent } from '../../utils/categoryIcons';
import { getCurrencySymbol } from '../../utils/currency';
import { ApertureDialogHeader } from './ApertureDialogHeader';
import { ApertureFieldLabel } from './ApertureFieldLabel';
import { PillToggleGroup } from './PillToggleGroup';

type TransactionType = 'income' | 'expense' | 'goal_contribution';

interface CreateOrUpdateTransactionModalProps {
	open: boolean;
	onClose: () => void;
	onCreated?: () => void | Promise<void>;
	onUpdated?: () => void | Promise<void>;
	transaction?: TransactionResponse | null;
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
	const theme = useTheme();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';
	const dispatch = useAppDispatch();

	const TITLE_MAX_LENGTH = 60;
	const DESCRIPTION_MAX_LENGTH = 200;

	const categories = useAppSelector(selectCategories);
	const categoriesInfo = useAppSelector(selectGetCategoriesInfo);
	const goals = useAppSelector(selectGoals);
	const goalsInfo = useAppSelector(selectGetGoalsInfo);
	const createInfo = useAppSelector(selectCreateTransactionInfo);
	const updateInfo = useAppSelector(selectUpdateTransactionInfo);
	const deleteInfo = useAppSelector(selectDeleteTransactionInfo);

	const isUpdateMode = !!transaction;
	const isSubmitting = isUpdateMode
		? updateInfo.status === FetchState.LOADING
		: createInfo.status === FetchState.LOADING;
	const isDeleting = deleteInfo.status === FetchState.LOADING;

	const [type, setType] = useState<TransactionType>('expense');
	const [categoryId, setCategoryId] = useState<number | ''>('');
	const [amount, setAmount] = useState('');
	const [date, setDate] = useState(getTodayString);
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [formError, setFormError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<{ title?: string; category?: string; amount?: string }>({});
	const [confirmDelete, setConfirmDelete] = useState(false);

	// Goals aren't "categories" in the management sense (see FIN-44/45), but contributing to a
	// goal is just creating a transaction tagged with that goal's dedicated category — so when
	// the Goals pill is selected, source the grid from goals instead of the categories list.
	const goalCategories = useMemo(
		() =>
			goals.map((goal) => ({
				id: goal.category_id,
				type: 'goal_contribution' as const,
				name: goal.category.name,
				icon: goal.category.icon,
				color: goal.category.color,
			})),
		[goals],
	);

	const filteredCategories = useMemo(() => {
		if (type === 'goal_contribution') return goalCategories;
		return categories.filter((c) => c.type === type);
	}, [categories, goalCategories, type]);

	useEffect(() => {
		if (!open) return;

		if (isUpdateMode && transaction) {
			const categoryType = transaction.category?.type;
			setType(categoryType === 'income' || categoryType === 'goal_contribution' ? categoryType : 'expense');
			setCategoryId(transaction.category_id);
			setAmount(formatAmountFromMinorUnits(transaction.amount));
			setDate(unixToDateString(transaction.occurred_at));
			setTitle(transaction.title);
			setDescription(transaction.description || '');
		} else {
			setType('expense');
			setCategoryId('');
			setAmount('');
			setDate(getTodayString());
			setTitle('');
			setDescription('');
		}

		setFormError(null);
		setFieldErrors({});
		setConfirmDelete(false);

		if (!categories.length && categoriesInfo.status === FetchState.IDLE) {
			dispatch(getCategories());
		}
		if (!goals.length && goalsInfo.status === FetchState.IDLE) {
			dispatch(getGoals());
		}
	}, [
		open,
		isUpdateMode,
		transaction,
		categories.length,
		categoriesInfo.status,
		goals.length,
		goalsInfo.status,
		dispatch,
	]);

	const handleTypeChange = (newType: TransactionType) => {
		setType(newType);
		const validIds =
			newType === 'goal_contribution'
				? goalCategories.map((c) => c.id)
				: categories.filter((c) => c.type === newType).map((c) => c.id);
		if (!isUpdateMode || !validIds.includes(categoryId as number)) {
			setCategoryId('');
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

	const handleSubmit = async () => {
		setFormError(null);

		if (!validate()) return;

		const numericAmount = parseFloat(amount.replace(',', '.'));
		const amountInMinorUnits = Math.round(numericAmount * 100);
		const occurredAt = Math.floor(new Date(`${date}T00:00:00`).getTime() / 1000);

		try {
			if (isUpdateMode && transaction) {
				const updateData: {
					category_id?: number;
					amount?: number;
					occurred_at?: number;
					title?: string;
					description?: string;
				} = {};

				if (transaction.category_id !== categoryId) updateData.category_id = categoryId as number;
				if (transaction.amount !== amountInMinorUnits) updateData.amount = amountInMinorUnits;
				if (transaction.occurred_at !== occurredAt) updateData.occurred_at = occurredAt;
				if (transaction.title !== title.trim()) updateData.title = title.trim();
				if ((transaction.description || '') !== description) {
					updateData.description = description || undefined;
				}

				if (Object.keys(updateData).length > 0) {
					await dispatch(updateTransaction({ id: transaction.id, body: updateData })).unwrap();
				}
			} else {
				await dispatch(
					createTransaction({
						category_id: categoryId as number,
						amount: amountInMinorUnits,
						occurred_at: occurredAt,
						title: title.trim(),
						description: description || undefined,
					}),
				).unwrap();
			}

			// Close first so the modal is gone before the parent refetches
			// (avoids white flash + modal re-appearing during PageStateHandler remount)
			onClose();
			if (isUpdateMode) {
				if (onUpdated) await onUpdated();
			} else {
				if (onCreated) await onCreated();
			}
		} catch (error: unknown) {
			setFormError(getErrorMessage(error));
		}
	};

	const handleDelete = async () => {
		if (!transaction) return;
		await dispatch(deleteTransaction(transaction.id)).unwrap();
		if (onUpdated) await onUpdated();
		onClose();
	};

	const handleClose = () => {
		if (isSubmitting || isDeleting) return;
		onClose();
	};

	const modalTitle = isUpdateMode
		? t('transactions.update', { defaultValue: 'Update Transaction' })
		: t('transactions.create');

	return (
		<Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth fullScreen={isAperture}>
			<DialogContent sx={{ p: 3 }}>
				{/* Header */}
				{isAperture ? (
					<>
						<ApertureDialogHeader
							title={modalTitle}
							onClose={handleClose}
							closeDisabled={isSubmitting}
							rightAction={{ label: t('common.save'), onClick: handleSubmit, disabled: isSubmitting || isDeleting }}
						/>
						<Divider sx={{ mb: 3 }} />
					</>
				) : (
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
						<Typography variant="h1">{modalTitle}</Typography>
						<IconButton onClick={handleClose} disabled={isSubmitting}>
							<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
						</IconButton>
					</Box>
				)}

				{/* Title */}
				{isAperture && <ApertureFieldLabel>{t('transactions.name')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('transactions.name') })}
					value={title}
					onChange={(e) => setTitle(e.target.value.slice(0, TITLE_MAX_LENGTH))}
					inputProps={{ maxLength: TITLE_MAX_LENGTH }}
					helperText={fieldErrors.title || `${title.length}/${TITLE_MAX_LENGTH}`}
					error={!!fieldErrors.title}
					sx={{ mb: 3 }}
				/>

				{/* Type */}
				{isAperture ? (
					<ApertureFieldLabel>{t('categories.type')}</ApertureFieldLabel>
				) : (
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
						{t('categories.type')}
					</Typography>
				)}
				<Box sx={{ mb: 3 }}>
					<PillToggleGroup
						options={[{ value: 'income' }, { value: 'expense' }, { value: 'goal_contribution', label: t('goals.goal') }]}
						value={type}
						onChange={handleTypeChange}
						i18nNamespace="transactions"
						fullWidth
						gap={0}
						px={1}
					/>
				</Box>

				{/* Category grid */}
				{isAperture ? (
					<ApertureFieldLabel>
						{type === 'goal_contribution' ? t('goals.title') : t('transactions.category')}
					</ApertureFieldLabel>
				) : (
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
						{type === 'goal_contribution' ? t('goals.title') : t('transactions.category')}
					</Typography>
				)}
				{isAperture ? (
					<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: fieldErrors.category ? 0.5 : 3 }}>
						{filteredCategories.map((category) => {
							const isSelected = categoryId === category.id;
							const categoryColor = category.color || theme.palette.primary.main;
							const IconComponent = getCategoryIconComponent(category.icon ?? null, category.type);
							return (
								<Box
									key={category.id}
									onClick={() => {
										setCategoryId(category.id);
										setFieldErrors((prev) => ({ ...prev, category: undefined }));
									}}
									sx={{
										display: 'flex',
										alignItems: 'center',
										gap: 0.75,
										px: 1.75,
										py: 0.9,
										borderRadius: 999,
										cursor: 'pointer',
										bgcolor: isSelected ? categoryColor : 'action.hover',
										transition: 'background-color 0.15s',
									}}
								>
									<IconComponent
										sx={{ fontSize: 18, color: isSelected ? '#FFFFFF' : categoryColor }}
									/>
									<Typography
										sx={{
											fontSize: '0.85rem',
											fontWeight: isSelected ? 600 : 400,
											color: isSelected ? '#FFFFFF' : 'text.secondary',
										}}
									>
										{category.name}
									</Typography>
								</Box>
							);
						})}
						{filteredCategories.length === 0 && (
							<Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
								{type === 'goal_contribution' ? t('goals.noGoals') : t('categories.noCategories')}
							</Typography>
						)}
					</Box>
				) : (
					<Box
						sx={{
							display: 'grid',
							gridTemplateColumns: 'repeat(3, 1fr)',
							gap: 1,
							mb: fieldErrors.category ? 0.5 : 3,
						}}
					>
						{filteredCategories.map((category) => {
							const isSelected = categoryId === category.id;
							const IconComponent = getCategoryIconComponent(
								category.icon ?? null,
								category.type,
							);
							return (
								<Box
									key={category.id}
									onClick={() => {
										setCategoryId(category.id);
										setFieldErrors((prev) => ({ ...prev, category: undefined }));
									}}
									sx={{
										display: 'flex',
										flexDirection: 'column',
										alignItems: 'center',
										gap: 0.75,
										p: 0.75,
										borderRadius: 2,
										cursor: 'pointer',
										outline: isSelected
											? `2px solid ${theme.palette.primary.main}`
											: '2px solid transparent',
										transition: 'outline-color 0.15s',
										'&:hover': { bgcolor: 'action.hover' },
									}}
								>
									<Avatar
										sx={{
											bgcolor: category.color || theme.palette.primary.main,
											width: 52,
											height: 52,
										}}
									>
										<IconComponent sx={{ fontSize: 26 }} />
									</Avatar>
								<Typography
									sx={{
										fontSize: '0.65rem',
										textAlign: 'center',
										lineHeight: 1.2,
										display: '-webkit-box',
										WebkitLineClamp: 2,
										WebkitBoxOrient: 'vertical',
										overflow: 'hidden',
										wordBreak: 'break-word',
										width: '100%',
										color: isSelected ? 'primary.main' : 'text.secondary',
									}}
								>
										{category.name}
									</Typography>
								</Box>
							);
						})}
						{filteredCategories.length === 0 && (
							<Typography
								variant="body2"
								color="text.secondary"
								sx={{ gridColumn: '1 / -1', py: 2, textAlign: 'center' }}
							>
								{type === 'goal_contribution' ? t('goals.noGoals') : t('categories.noCategories')}
							</Typography>
						)}
					</Box>
				)}
				{fieldErrors.category && (
					<Typography variant="caption" color="error" sx={{ display: 'block', mb: 3 }}>
						{fieldErrors.category}
					</Typography>
				)}

				{/* Amount */}
				{isAperture && <ApertureFieldLabel>{t('transactions.amount')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('transactions.amount') })}
					value={amount}
					onChange={(e) => setAmount(e.target.value)}
					type="number"
					slotProps={{
						htmlInput: { step: '0.01', min: '0' },
						...(isAperture
							? {
									input: {
										startAdornment: (
											<InputAdornment position="start">
												<Typography sx={{ fontWeight: 700, fontSize: '1.5rem' }}>
													{getCurrencySymbol('KZT')}
												</Typography>
											</InputAdornment>
										),
									},
								}
							: {}),
					}}
					error={!!fieldErrors.amount}
					helperText={fieldErrors.amount}
					sx={{ mb: 3, ...(isAperture ? { '& input': { fontWeight: 700, fontSize: '1.5rem' } } : {}) }}
				/>

				{/* Date */}
				{isAperture && <ApertureFieldLabel>{t('transactions.date')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('transactions.date') })}
					type="date"
					value={date}
					onChange={(e) => setDate(e.target.value)}
					slotProps={{
						inputLabel: { shrink: true },
						htmlInput: { max: new Date().toISOString().split('T')[0] },
					}}
					sx={{ mb: 3 }}
				/>

				{/* Description */}
				{isAperture && (
					<ApertureFieldLabel>
						{t('transactions.description')}{' '}
						<Box component="span" sx={{ textTransform: 'none', fontWeight: 400 }}>
							({t('common.optional', { defaultValue: 'optional' })})
						</Box>
					</ApertureFieldLabel>
				)}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('transactions.description') })}
					value={description}
					onChange={(e) => setDescription(e.target.value.slice(0, DESCRIPTION_MAX_LENGTH))}
					multiline
					minRows={2}
					slotProps={{ htmlInput: { maxLength: DESCRIPTION_MAX_LENGTH } }}
					helperText={`${description.length}/${DESCRIPTION_MAX_LENGTH}`}
				/>

				{formError && (
					<Typography variant="body2" color="error" sx={{ mt: 2 }}>
						{formError}
					</Typography>
				)}
			</DialogContent>

			<DialogActions
				sx={
					isAperture
						? { px: 3, pb: 3, gap: 1, flexDirection: 'column', alignItems: 'stretch' }
						: {
								px: 3,
								pb: 3,
								gap: 1,
								justifyContent: isUpdateMode && !confirmDelete ? 'space-between' : 'flex-end',
							}
				}
			>
				{isUpdateMode && !confirmDelete && !isAperture && (
					<Button
						variant="outlined"
						color="error"
						startIcon={<DeleteOutlineIcon />}
						onClick={() => setConfirmDelete(true)}
						disabled={isSubmitting || isDeleting}
					>
						{t('common.delete')}
					</Button>
				)}

				{isUpdateMode && confirmDelete && (
					<Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
						<Button
							variant="contained"
							color="error"
							onClick={handleDelete}
							disabled={isDeleting}
							startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : undefined}
							sx={{ flex: 1 }}
						>
							{t('categories.confirmDelete')}
						</Button>
						<Button variant="outlined" onClick={() => setConfirmDelete(false)} disabled={isDeleting}>
							{t('common.cancel')}
						</Button>
					</Box>
				)}

				{!confirmDelete && isAperture && (
					<>
						<Button
							fullWidth
							variant="contained"
							onClick={handleSubmit}
							disabled={isSubmitting || isDeleting}
							startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
							sx={{ py: 1.5 }}
						>
							{modalTitle}
						</Button>
						{isUpdateMode && (
							<Button
								fullWidth
								onClick={() => setConfirmDelete(true)}
								disabled={isSubmitting || isDeleting}
								sx={{ color: 'error.main', fontWeight: 600 }}
							>
								{t('common.delete')}
							</Button>
						)}
					</>
				)}

				{!confirmDelete && !isAperture && (
					<Box sx={{ display: 'flex', gap: 1 }}>
						<Button variant="outlined" onClick={handleClose} disabled={isSubmitting || isDeleting}>
							{t('common.cancel')}
						</Button>
						<Button
							variant="contained"
							onClick={handleSubmit}
							disabled={isSubmitting || isDeleting}
							startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
						>
							{t('common.save')}
						</Button>
					</Box>
				)}
			</DialogActions>
		</Dialog>
	);
};

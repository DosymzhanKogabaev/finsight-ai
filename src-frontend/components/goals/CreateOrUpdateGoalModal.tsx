import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import {
	Avatar,
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	Divider,
	InputAdornment,
	TextField,
	Typography,
	IconButton,
	useTheme,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GoalResponse } from '@/shared';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { createGoal, deleteGoal, updateGoal } from '../../redux/slices/goals/asyncReducers';
import { selectCreateGoalInfo, selectDeleteGoalInfo, selectUpdateGoalInfo } from '../../redux/slices/goals/goalsSlice';
import { FetchState } from '../../redux/types';
import { CATEGORY_PRESET_COLORS, DEFAULT_CATEGORY_COLOR } from '../../utils/categoryColors';
import { getAllCategoryIcons } from '../../utils/categoryIcons';
import { getCurrencySymbol } from '../../utils/currency';
import { ApertureDialogHeader } from '../common/ApertureDialogHeader';
import { ApertureFieldLabel } from '../common/ApertureFieldLabel';

interface CreateOrUpdateGoalModalProps {
	open: boolean;
	onClose: () => void;
	onSaved: () => void;
	goal?: GoalResponse | null;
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

const dateStringToUnix = (dateString: string) => {
	return Math.floor(new Date(`${dateString}T00:00:00`).getTime() / 1000);
};

const formatAmountFromMinorUnits = (amountInMinorUnits: number) => {
	return (amountInMinorUnits / 100).toString();
};

export const CreateOrUpdateGoalModal = ({ open, onClose, onSaved, goal }: CreateOrUpdateGoalModalProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';
	const dispatch = useAppDispatch();

	const createInfo = useAppSelector(selectCreateGoalInfo);
	const updateInfo = useAppSelector(selectUpdateGoalInfo);
	const deleteInfo = useAppSelector(selectDeleteGoalInfo);

	const isEditing = !!goal;
	const isSaving = createInfo.status === FetchState.LOADING || updateInfo.status === FetchState.LOADING;
	const isDeleting = deleteInfo.status === FetchState.LOADING;

	const [name, setName] = useState('');
	const [targetAmount, setTargetAmount] = useState('');
	const [targetDate, setTargetDate] = useState('');
	const [selectedColor, setSelectedColor] = useState(DEFAULT_CATEGORY_COLOR);
	const [selectedIcon, setSelectedIcon] = useState<string>('savings');
	const [confirmDelete, setConfirmDelete] = useState(false);

	useEffect(() => {
		if (open) {
			if (goal) {
				setName(goal.category.name);
				setTargetAmount(formatAmountFromMinorUnits(goal.target_amount));
				setTargetDate(goal.target_date ? unixToDateString(goal.target_date) : '');
				setSelectedColor(goal.category.color || DEFAULT_CATEGORY_COLOR);
				setSelectedIcon(goal.category.icon || 'savings');
			} else {
				setName('');
				setTargetAmount('');
				setTargetDate('');
				setSelectedColor(DEFAULT_CATEGORY_COLOR);
				setSelectedIcon('savings');
			}
			setConfirmDelete(false);
		}
	}, [open, goal]);

	const handleSave = async () => {
		const trimmedName = name.trim();
		const amountValue = Math.round(parseFloat(targetAmount) * 100);
		if (!trimmedName || !amountValue || amountValue <= 0) return;

		const targetDateUnix = targetDate ? dateStringToUnix(targetDate) : null;

		if (isEditing && goal) {
			await dispatch(
				updateGoal({
					id: goal.id,
					body: {
						name: trimmedName,
						target_amount: amountValue,
						target_date: targetDateUnix,
						color: selectedColor,
						icon: selectedIcon,
					},
				}),
			).unwrap();
		} else {
			await dispatch(
				createGoal({
					name: trimmedName,
					target_amount: amountValue,
					target_date: targetDateUnix,
					color: selectedColor,
					icon: selectedIcon,
				}),
			).unwrap();
		}

		onSaved();
		onClose();
	};

	const handleDelete = async () => {
		if (!goal) return;
		await dispatch(deleteGoal(goal.id)).unwrap();
		onSaved();
		onClose();
	};

	const allIcons = getAllCategoryIcons();
	const isSaveDisabled = !name.trim() || !targetAmount || parseFloat(targetAmount) <= 0 || isSaving || isDeleting;
	const modalTitle = isEditing ? t('goals.edit') : t('goals.create');

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={isAperture}>
			<DialogContent sx={{ p: 3 }}>
				{isAperture ? (
					<>
						<ApertureDialogHeader
							title={modalTitle}
							onClose={onClose}
							closeDisabled={isSaving || isDeleting}
							rightAction={{ label: t('common.save'), onClick: handleSave, disabled: isSaveDisabled }}
						/>
						<Divider sx={{ mb: 3 }} />
					</>
				) : (
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
						<Typography variant="h1">{modalTitle}</Typography>
						<IconButton onClick={onClose} disabled={isSaving || isDeleting}>
							<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
						</IconButton>
					</Box>
				)}

				{/* Name */}
				{isAperture && <ApertureFieldLabel>{t('goals.name')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('goals.name') })}
					value={name}
					onChange={(e) => setName(e.target.value)}
					sx={{ mb: 3 }}
					inputProps={{ maxLength: 50 }}
					helperText={`${name.length}/50`}
				/>

				{/* Target amount */}
				{isAperture && <ApertureFieldLabel>{t('goals.targetAmount')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					type="number"
					{...(isAperture ? { hiddenLabel: true } : { label: t('goals.targetAmount') })}
					value={targetAmount}
					onChange={(e) => setTargetAmount(e.target.value)}
					sx={{ mb: 3, ...(isAperture ? { '& input': { fontWeight: 700, fontSize: '1.5rem' } } : {}) }}
					inputProps={{ min: 0, step: '0.01' }}
					slotProps={
						isAperture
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
							: undefined
					}
				/>

				{/* Target date (optional) */}
				{isAperture && <ApertureFieldLabel>{t('goals.targetDate')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					type="date"
					{...(isAperture ? { hiddenLabel: true } : { label: t('goals.targetDate') })}
					value={targetDate}
					onChange={(e) => setTargetDate(e.target.value)}
					InputLabelProps={{ shrink: true }}
					inputProps={{ min: getTodayString() }}
					sx={{ mb: 3 }}
				/>

				{/* Color */}
				{isAperture ? (
					<ApertureFieldLabel>{t('goals.color')}</ApertureFieldLabel>
				) : (
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
						{t('goals.color')}
					</Typography>
				)}
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1.5, mb: 3 }}>
					{CATEGORY_PRESET_COLORS.map((color) => {
						const isSelected = selectedColor === color.value;
						return (
							<Box
								key={color.value}
								onClick={() => setSelectedColor(color.value)}
								sx={{
									width: 36,
									height: 36,
									borderRadius: '50%',
									bgcolor: color.value,
									cursor: 'pointer',
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'center',
									justifySelf: 'center',
									outline: isSelected ? `3px solid ${theme.palette.text.primary}` : '3px solid transparent',
									outlineOffset: '2px',
									transition: 'outline-color 0.15s',
								}}
							>
								{isSelected && <CheckIcon sx={{ fontSize: 18, color: '#fff' }} />}
							</Box>
						);
					})}
				</Box>

				{/* Icon */}
				{isAperture ? (
					<ApertureFieldLabel>{t('goals.icon')}</ApertureFieldLabel>
				) : (
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
						{t('goals.icon')}
					</Typography>
				)}
				<Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 1.5 }}>
					{allIcons.map(({ name: iconName, component: IconComponent }) => {
						const isSelected = selectedIcon === iconName;
						return (
							<Box
								key={iconName}
								onClick={() => setSelectedIcon(iconName)}
								sx={{
									p: 0,
									borderRadius: '50%',
									cursor: 'pointer',
									justifySelf: 'center',
									outline: isSelected ? `2px solid ${theme.palette.primary.main}` : '2px solid transparent',
									outlineOffset: '2px',
									transition: 'outline-color 0.15s',
								}}
							>
								<Avatar
									sx={{
										bgcolor: isSelected ? selectedColor : theme.palette.action.hover,
										width: 36,
										height: 36,
										transition: 'background-color 0.15s',
									}}
								>
									<IconComponent
										sx={{
											fontSize: 18,
											color: isSelected ? '#fff' : 'text.secondary',
											transition: 'color 0.15s',
										}}
									/>
								</Avatar>
							</Box>
						);
					})}
				</Box>
			</DialogContent>

			<DialogActions
				sx={
					isAperture
						? { px: 3, pb: 3, gap: 1, flexDirection: 'column', alignItems: 'stretch' }
						: {
								px: 3,
								pb: 3,
								gap: 1,
								justifyContent: isEditing && !confirmDelete ? 'space-between' : 'flex-end',
							}
				}
			>
				{isEditing && !confirmDelete && !isAperture && (
					<Button
						variant="outlined"
						color="error"
						startIcon={<DeleteOutlineIcon />}
						onClick={() => setConfirmDelete(true)}
						disabled={isSaving || isDeleting}
					>
						{t('common.delete')}
					</Button>
				)}

				{isEditing && confirmDelete && (
					<Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
						<Button
							variant="contained"
							color="error"
							onClick={handleDelete}
							disabled={isDeleting}
							startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : undefined}
							sx={{ flex: 1 }}
						>
							{t('goals.confirmDelete')}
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
							onClick={handleSave}
							disabled={isSaveDisabled}
							startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
							sx={{ py: 1.5 }}
						>
							{modalTitle}
						</Button>
						{isEditing && (
							<Button
								fullWidth
								onClick={() => setConfirmDelete(true)}
								disabled={isSaving || isDeleting}
								sx={{ color: 'error.main', fontWeight: 600 }}
							>
								{t('common.delete')}
							</Button>
						)}
					</>
				)}

				{!confirmDelete && !isAperture && (
					<Box sx={{ display: 'flex', gap: 1 }}>
						<Button variant="outlined" onClick={onClose} disabled={isSaving || isDeleting}>
							{t('common.cancel')}
						</Button>
						<Button
							variant="contained"
							onClick={handleSave}
							disabled={isSaveDisabled}
							startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
						>
							{t('common.save')}
						</Button>
					</Box>
				)}
			</DialogActions>
		</Dialog>
	);
};

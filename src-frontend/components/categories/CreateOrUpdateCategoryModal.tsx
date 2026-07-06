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
	TextField,
	Typography,
	IconButton,
	useTheme,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryResponse } from '@/shared';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { createCategory, deleteCategory, updateCategory } from '../../redux/slices/categories/asyncReducers';
import {
	selectCreateCategoryInfo,
	selectDeleteCategoryInfo,
	selectUpdateCategoryInfo,
} from '../../redux/slices/categories/categoriesSlice';
import { FetchState } from '../../redux/types';
import { PillToggleGroup } from '../common/PillToggleGroup';
import { CATEGORY_PRESET_COLORS, DEFAULT_CATEGORY_COLOR } from '../../utils/categoryColors';
import { getAllCategoryIcons } from '../../utils/categoryIcons';

type CategoryType = 'income' | 'expense';

interface CreateOrUpdateCategoryModalProps {
	open: boolean;
	onClose: () => void;
	onSaved: () => void;
	category?: CategoryResponse | null;
}

export const CreateOrUpdateCategoryModal = ({ open, onClose, onSaved, category }: CreateOrUpdateCategoryModalProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const dispatch = useAppDispatch();

	const createInfo = useAppSelector(selectCreateCategoryInfo);
	const updateInfo = useAppSelector(selectUpdateCategoryInfo);
	const deleteInfo = useAppSelector(selectDeleteCategoryInfo);

	const isEditing = !!category;
	const isSaving = createInfo.status === FetchState.LOADING || updateInfo.status === FetchState.LOADING;
	const isDeleting = deleteInfo.status === FetchState.LOADING;

	const [name, setName] = useState('');
	const [type, setType] = useState<CategoryType>('expense');
	const [selectedColor, setSelectedColor] = useState(DEFAULT_CATEGORY_COLOR);
	const [selectedIcon, setSelectedIcon] = useState<string>('more');
	const [confirmDelete, setConfirmDelete] = useState(false);

	useEffect(() => {
		if (open) {
			if (category) {
				setName(category.name);
				// This modal only manages user-facing income/expense categories;
				// goal-linked categories are system-managed and never edited here.
				setType(category.type === 'income' ? 'income' : 'expense');
				setSelectedColor(category.color || DEFAULT_CATEGORY_COLOR);
				setSelectedIcon(category.icon || 'more');
			} else {
				setName('');
				setType('expense');
				setSelectedColor(DEFAULT_CATEGORY_COLOR);
				setSelectedIcon('more');
			}
			setConfirmDelete(false);
		}
	}, [open, category]);

	const handleSave = async () => {
		if (!name.trim()) return;

		if (isEditing && category) {
			await dispatch(
				updateCategory({
					id: category.id,
					body: { name: name.trim(), type, color: selectedColor, icon: selectedIcon },
				}),
			).unwrap();
		} else {
			await dispatch(createCategory({ name: name.trim(), type, color: selectedColor, icon: selectedIcon })).unwrap();
		}

		onSaved();
		onClose();
	};

	const handleDelete = async () => {
		if (!category) return;
		await dispatch(deleteCategory(category.id)).unwrap();
		onSaved();
		onClose();
	};

	const allIcons = getAllCategoryIcons();

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogContent sx={{ p: 3 }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
					<Typography variant="h1">{isEditing ? t('categories.edit') : t('categories.create')}</Typography>
					<IconButton onClick={onClose} disabled={isSaving || isDeleting}>
						<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
					</IconButton>
				</Box>

				{/* Name */}
				<TextField
					fullWidth
					label={t('categories.name')}
					value={name}
					onChange={(e) => setName(e.target.value)}
					sx={{ mb: 3 }}
					inputProps={{ maxLength: 20 }}
					helperText={`${name.length}/20`}
				/>

				{/* Type */}
				<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
					{t('categories.type')}
				</Typography>
				<Box sx={{ mb: 3 }}>
					<PillToggleGroup
						options={['income', 'expense'] as CategoryType[]}
						value={type}
						onChange={setType}
						i18nNamespace="transactions"
						fullWidth
						gap={0}
						px={1}
					/>
				</Box>

				{/* Color */}
				<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
					{t('categories.color')}
				</Typography>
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
				<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
					{t('categories.icon')}
				</Typography>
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
				sx={{ px: 3, pb: 3, gap: 1, justifyContent: isEditing && !confirmDelete ? 'space-between' : 'flex-end' }}
			>
				{isEditing && !confirmDelete && (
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
							{t('categories.confirmDelete')}
						</Button>
						<Button variant="outlined" onClick={() => setConfirmDelete(false)} disabled={isDeleting}>
							{t('common.cancel')}
						</Button>
					</Box>
				)}

				{!confirmDelete && (
					<Box sx={{ display: 'flex', gap: 1 }}>
						<Button variant="outlined" onClick={onClose} disabled={isSaving || isDeleting}>
							{t('common.cancel')}
						</Button>
						<Button
							variant="contained"
							onClick={handleSave}
							disabled={!name.trim() || isSaving || isDeleting}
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

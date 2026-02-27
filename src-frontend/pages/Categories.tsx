import { Box, Card, CardContent, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryResponse } from '@/shared';
import { CategoryCard } from '../components/common/CategoryCard';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { CategoriesTopComponent } from '../components/categories/CategoriesTopComponent';
import { CreateOrUpdateCategoryModal } from '../components/categories/CreateOrUpdateCategoryModal';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getCategories } from '../redux/slices/categories/asyncReducers';
import { selectCategories, selectGetCategoriesInfo } from '../redux/slices/categories/categoriesSlice';

type CategoryTypeFilter = 'all' | 'income' | 'expense';

export const Categories = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const categories = useAppSelector(selectCategories);
	const categoriesInfo = useAppSelector(selectGetCategoriesInfo);

	const [typeFilter, setTypeFilter] = useState<CategoryTypeFilter>('all');
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedCategory, setSelectedCategory] = useState<CategoryResponse | null>(null);

	useEffect(() => {
		dispatch(getCategories());
	}, [dispatch]);

	const { userCategories, systemCategories } = useMemo(() => {
		const filtered =
			typeFilter === 'all' ? categories : categories.filter((c) => c.type === typeFilter);

		return {
			userCategories: filtered.filter((c) => c.user_id !== null),
			systemCategories: filtered.filter((c) => c.user_id === null),
		};
	}, [categories, typeFilter]);

	const handleOpenCreate = () => {
		setSelectedCategory(null);
		setIsModalOpen(true);
	};

	const handleOpenEdit = (category: CategoryResponse) => {
		setSelectedCategory(category);
		setIsModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setSelectedCategory(null);
	};

	const handleSaved = () => {
		dispatch(getCategories());
	};

	const hasNoCategories = userCategories.length === 0 && systemCategories.length === 0;

	return (
		<PageStateHandler fetchInfo={categoriesInfo} showLoadingCondition={!categories.length}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
				<Typography variant="h1">{t('categories.title')}</Typography>
			</Box>

			<CategoriesTopComponent
				typeFilter={typeFilter}
				setTypeFilter={setTypeFilter}
				setIsCreateOpen={handleOpenCreate}
			/>

			{hasNoCategories && (
				<Card elevation={2}>
					<CardContent>
						<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
							{t('categories.noCategories')}
						</Typography>
					</CardContent>
				</Card>
			)}

			{userCategories.length > 0 && (
				<Box sx={{ mb: 2 }}>
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, px: 0.5 }}>
						{t('categories.myCategories')}
					</Typography>
					{userCategories.map((category) => (
						<CategoryCard
							key={category.id}
							category={category}
							onClick={() => handleOpenEdit(category)}
						/>
					))}
				</Box>
			)}

			{systemCategories.length > 0 && (
				<Box>
					<Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1, px: 0.5 }}>
						{t('categories.systemCategories')}
					</Typography>
					{systemCategories.map((category) => (
						<CategoryCard key={category.id} category={category} isSystem />
					))}
				</Box>
			)}

			<CreateOrUpdateCategoryModal
				open={isModalOpen}
				onClose={handleCloseModal}
				onSaved={handleSaved}
				category={selectedCategory}
			/>
		</PageStateHandler>
	);
};

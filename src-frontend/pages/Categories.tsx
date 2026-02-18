import { Box, Card, CardContent, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CategoryCard } from '../components/common/CategoryCard';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { CategoriesTopComponent } from '../components/categories/CategoriesTopComponent';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getCategories } from '../redux/slices/categories/asyncReducers';
import { selectCategories, selectGetCategoriesInfo } from '../redux/slices/categories/categoriesSlice';

type CategoryTypeFilter = 'all' | 'income' | 'expense';

/**
 * Categories page - Manage income and expense categories
 */
export const Categories = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const categories = useAppSelector(selectCategories);
	const categoriesInfo = useAppSelector(selectGetCategoriesInfo);

	const [typeFilter, setTypeFilter] = useState<CategoryTypeFilter>('all');

	useEffect(() => {
		dispatch(getCategories());
	}, [dispatch]);

	const filteredCategories = useMemo(() => {
		if (typeFilter === 'all') {
			return categories;
		}
		return categories.filter((category) => category.type === typeFilter);
	}, [categories, typeFilter]);

	return (
		<PageStateHandler fetchInfo={categoriesInfo} showLoadingCondition={!categories.length}>
			<>
				<Box
					sx={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						mb: 2,
					}}
				>
					<Typography variant="h1">{t('categories.title')}</Typography>
				</Box>

				<CategoriesTopComponent typeFilter={typeFilter} setTypeFilter={setTypeFilter} />

				{!filteredCategories.length && (
					<Card elevation={2}>
						<CardContent>
							<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
								{t('dashboard.noTransactions', { defaultValue: 'No categories found' })}
							</Typography>
						</CardContent>
					</Card>
				)}

				<Box>
					{filteredCategories.map((category) => (
						<CategoryCard key={category.id} category={category} />
					))}
				</Box>
			</>
		</PageStateHandler>
	);
};

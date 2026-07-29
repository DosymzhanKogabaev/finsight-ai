import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { Box, IconButton, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ArticleCard } from '../components/knowledgeBase/ArticleCard';
import { ArticleCategoryFilter, CategoryFilterValue } from '../components/knowledgeBase/ArticleCategoryFilter';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getArticles } from '../redux/slices/articles/asyncReducers';
import { selectArticles, selectGetArticlesInfo } from '../redux/slices/articles/articlesSlice';
import { MainRoutes } from '../routes/routes/main';

export const KnowledgeBase = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const handleBack = useBackNavigate(MainRoutes.DASHBOARD);
	const dispatch = useAppDispatch();

	const articles = useAppSelector(selectArticles);
	const articlesInfo = useAppSelector(selectGetArticlesInfo);

	const [categoryFilter, setCategoryFilter] = useState<CategoryFilterValue>('all');

	useEffect(() => {
		dispatch(getArticles());
	}, [dispatch]);

	const filteredArticles = useMemo(() => {
		if (categoryFilter === 'all') return articles;
		return articles.filter((article) => article.category === categoryFilter);
	}, [articles, categoryFilter]);

	return (
		<PageStateHandler fetchInfo={articlesInfo} showLoadingCondition={!articles.length}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('knowledgeBase.title')}</Typography>
			</Box>

			<ArticleCategoryFilter value={categoryFilter} onChange={setCategoryFilter} />

			{filteredArticles.length === 0 ? (
				<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', py: 6, color: 'text.secondary' }}>
					<MenuBookOutlinedIcon sx={{ fontSize: 40, mb: 1.5, opacity: 0.5 }} />
					<Typography variant="body1" sx={{ fontWeight: 600 }}>
						{categoryFilter === 'all'
							? t('knowledgeBase.noArticlesGeneric')
							: t('knowledgeBase.noArticles', { category: t(`knowledgeBase.categories.${categoryFilter}`) })}
					</Typography>
					<Typography variant="body2">{t('knowledgeBase.checkBackSoon')}</Typography>
				</Box>
			) : (
				filteredArticles.map((article) => (
					<ArticleCard key={article.id} article={article} onClick={() => navigate(`${MainRoutes.KNOWLEDGE_BASE}/${article.slug}`)} />
				))
			)}
		</PageStateHandler>
	);
};

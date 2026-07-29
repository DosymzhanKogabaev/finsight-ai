import { Box, Card, CardContent, Typography, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getArticles } from '../../redux/slices/articles/asyncReducers';
import { selectArticles } from '../../redux/slices/articles/articlesSlice';
import { MainRoutes } from '../../routes/routes/main';

const TEASER_ARTICLE_COUNT = 2;

/**
 * Dashboard promo card surfacing the Knowledge Base (FIN-61) proactively —
 * the Account menu entry alone would bury a brand-new feature, so this gives
 * it visible real estate on the page users already open every day.
 */
export const KnowledgeBaseTeaser = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const dispatch = useAppDispatch();

	const articles = useAppSelector(selectArticles);

	useEffect(() => {
		dispatch(getArticles());
	}, [dispatch]);

	if (articles.length === 0) return null;

	const accentColor = theme.custom?.gradientAccent ?? theme.palette.primary.main;
	const previewArticles = articles.slice(0, TEASER_ARTICLE_COUNT);

	return (
		<Card
			elevation={0}
			onClick={() => navigate(MainRoutes.KNOWLEDGE_BASE)}
			sx={{
				mb: 2,
				cursor: 'pointer',
				border: 1,
				borderColor: alpha(accentColor, 0.3),
				bgcolor: alpha(accentColor, 0.06),
				'&:hover': { bgcolor: alpha(accentColor, 0.1) },
			}}
		>
			<CardContent>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
					<Typography variant="body1" sx={{ fontWeight: 700 }}>
						{t('knowledgeBase.dashboardTeaserTitle')}
					</Typography>
					<Typography variant="body2" sx={{ color: accentColor, fontWeight: 600 }}>
						{t('knowledgeBase.seeAll')}
					</Typography>
				</Box>
				<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
					{previewArticles.map((article) => (
						<Typography key={article.id} variant="body2" color="text.secondary">
							• {article.title}
						</Typography>
					))}
				</Box>
			</CardContent>
		</Card>
	);
};

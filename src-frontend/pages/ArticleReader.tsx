import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import { Box, Button, Chip, IconButton, Typography, useTheme } from '@mui/material';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { ArticleBody } from '../components/knowledgeBase/ArticleBody';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getArticleBySlug } from '../redux/slices/articles/asyncReducers';
import { selectCurrentArticle, selectGetArticleInfo } from '../redux/slices/articles/articlesSlice';
import { MainRoutes } from '../routes/routes/main';
import { getArticleCategoryChipSx } from '../utils/articleCategories';

export const ArticleReader = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const navigate = useNavigate();
	const handleBack = useBackNavigate(MainRoutes.KNOWLEDGE_BASE);
	const dispatch = useAppDispatch();
	const { slug } = useParams<{ slug: string }>();

	const article = useAppSelector(selectCurrentArticle);
	const articleInfo = useAppSelector(selectGetArticleInfo);

	useEffect(() => {
		if (slug) dispatch(getArticleBySlug(slug));
	}, [dispatch, slug]);

	const isCurrent = article?.slug === slug;

	return (
		<PageStateHandler fetchInfo={articleInfo} showLoadingCondition={!isCurrent}>
			{isCurrent && article && (
				<Box sx={{ pb: 2 }}>
					<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
						<IconButton onClick={handleBack} size="small">
							<ChevronLeftIcon />
						</IconButton>
					</Box>

					<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
						<Chip
							size="small"
							label={t(`knowledgeBase.categories.${article.category}`)}
							sx={{
								...getArticleCategoryChipSx(theme, article.category),
								fontWeight: 700,
								textTransform: 'uppercase',
								fontSize: '0.7rem',
							}}
						/>
						<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
							<AccessTimeOutlinedIcon sx={{ fontSize: 16 }} />
							<Typography variant="caption">{t('knowledgeBase.minRead', { count: article.reading_time_minutes })}</Typography>
						</Box>
					</Box>

					<Typography variant="h1" sx={{ mb: 3 }}>
						{article.title}
					</Typography>

					{article.is_locked ? (
						<Box>
							<Box
								sx={{
									position: 'relative',
									maxHeight: 90,
									overflow: 'hidden',
									'&::after': {
										content: '""',
										position: 'absolute',
										inset: 0,
										backgroundImage: (t) => `linear-gradient(to bottom, transparent, ${t.palette.background.default})`,
									},
								}}
							>
								<Typography variant="body1" sx={{ lineHeight: 1.7 }}>
									{article.excerpt}
								</Typography>
							</Box>

							<Box
								sx={{
									mt: 2,
									p: 3,
									borderRadius: 4,
									textAlign: 'center',
									bgcolor: 'action.hover',
								}}
							>
								<Box
									sx={{
										width: 48,
										height: 48,
										borderRadius: '50%',
										mx: 'auto',
										mb: 1.5,
										display: 'flex',
										alignItems: 'center',
										justifyContent: 'center',
										...(theme.custom?.gradientGlow ?? { bgcolor: 'primary.main', color: '#fff' }),
									}}
								>
									<LockOutlinedIcon />
								</Box>
								<Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
									{t('knowledgeBase.lockedTitle')}
								</Typography>
								<Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
									{t('knowledgeBase.lockedSubtitle')}
								</Typography>
								<Button fullWidth variant="contained" size="large" onClick={() => navigate(MainRoutes.UPGRADE)}>
									{t('knowledgeBase.upgradeButton')}
								</Button>
							</Box>
						</Box>
					) : (
						<ArticleBody body={article.body ?? ''} />
					)}
				</Box>
			)}
		</PageStateHandler>
	);
};

import { ArticleListItem } from '@/shared';
import AccessTimeOutlinedIcon from '@mui/icons-material/AccessTimeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { Box, Card, CardContent, Chip, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { getArticleCategoryChipSx } from '../../utils/articleCategories';

interface ArticleCardProps {
	article: ArticleListItem;
	onClick: () => void;
}

export const ArticleCard = ({ article, onClick }: ArticleCardProps) => {
	const { t } = useTranslation();
	const theme = useTheme();

	return (
		<Card elevation={2} sx={{ mb: 1.5 }}>
			<CardContent onClick={onClick} sx={{ cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' }, '&:last-child': { pb: 2 } }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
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
					{article.is_locked && (
						<Chip
							size="small"
							icon={<LockOutlinedIcon sx={{ fontSize: '14px !important' }} />}
							label={t('knowledgeBase.proBadge')}
							sx={{
								...(theme.custom?.gradientGlow ?? { bgcolor: 'warning.main', color: '#fff' }),
								fontWeight: 700,
								fontSize: '0.7rem',
							}}
						/>
					)}
				</Box>

				<Typography variant="body1" sx={{ fontWeight: 700, mb: 0.5 }}>
					{article.title}
				</Typography>

				<Typography
					variant="body2"
					color="text.secondary"
					sx={{
						mb: 1,
						display: '-webkit-box',
						WebkitLineClamp: 2,
						WebkitBoxOrient: 'vertical',
						overflow: 'hidden',
					}}
				>
					{article.excerpt}
				</Typography>

				<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
					<AccessTimeOutlinedIcon sx={{ fontSize: 16 }} />
					<Typography variant="caption">{t('knowledgeBase.minRead', { count: article.reading_time_minutes })}</Typography>
				</Box>
			</CardContent>
		</Card>
	);
};

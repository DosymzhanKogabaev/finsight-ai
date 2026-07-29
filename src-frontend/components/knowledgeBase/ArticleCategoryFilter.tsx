import { ArticleCategory } from '@/shared';
import { Box, Chip } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { ARTICLE_CATEGORIES } from '../../utils/articleCategories';

export type CategoryFilterValue = ArticleCategory | 'all';

interface ArticleCategoryFilterProps {
	value: CategoryFilterValue;
	onChange: (value: CategoryFilterValue) => void;
}

/**
 * Wrapping filter-chip row for the Knowledge Base list (All + 7 topics) —
 * a plain PillToggleGroup doesn't fit here since that component assumes a
 * small, equal-width segmented control, not an 8-option wrapping tag row.
 */
export const ArticleCategoryFilter = ({ value, onChange }: ArticleCategoryFilterProps) => {
	const { t } = useTranslation();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';

	const options: CategoryFilterValue[] = ['all', ...ARTICLE_CATEGORIES];

	return (
		<Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
			{options.map((option) => {
				const isSelected = value === option;
				const label = option === 'all' ? t('knowledgeBase.all') : t(`knowledgeBase.categories.${option}`);

				return (
					<Chip
						key={option}
						label={label}
						onClick={() => onChange(option)}
						sx={{
							fontWeight: isSelected ? 700 : 500,
							bgcolor: isSelected ? (isAperture ? 'text.primary' : 'primary.light') : isAperture ? 'action.hover' : 'transparent',
							color: isSelected ? (isAperture ? 'background.paper' : 'primary.contrastText') : 'text.secondary',
							border: isAperture ? 'none' : '1px solid',
							borderColor: isSelected ? 'transparent' : 'divider',
							'&:hover': {
								bgcolor: isSelected ? (isAperture ? 'text.primary' : 'primary.light') : isAperture ? 'action.selected' : 'action.hover',
							},
						}}
					/>
				);
			})}
		</Box>
	);
};

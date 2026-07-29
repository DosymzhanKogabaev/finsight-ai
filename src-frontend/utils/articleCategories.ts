import { ArticleCategory } from '@/shared';
import { alpha, Theme } from '@mui/material/styles';

export const ARTICLE_CATEGORIES: ArticleCategory[] = ['budgeting', 'saving', 'investing', 'debt', 'credit', 'taxes', 'other'];

const getArticleCategoryMainColor = (theme: Theme, category: ArticleCategory): string => {
	switch (category) {
		case 'budgeting':
			return theme.palette.primary.main;
		case 'saving':
			return theme.palette.success.main;
		case 'investing':
			return theme.palette.warning.main;
		case 'debt':
			return theme.palette.error.main;
		case 'credit':
			return theme.palette.secondary.main;
		case 'taxes':
			return theme.palette.info.main;
		case 'other':
			return theme.palette.text.secondary;
	}
};

export const getArticleCategoryChipSx = (theme: Theme, category: ArticleCategory) => {
	const color = getArticleCategoryMainColor(theme, category);
	return { bgcolor: alpha(color, 0.15), color };
};

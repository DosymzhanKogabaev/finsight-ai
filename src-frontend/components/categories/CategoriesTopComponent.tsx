import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Card, CardContent, useMediaQuery } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PillToggleGroup } from '../common/PillToggleGroup';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { XXS_BREAKPOINT_PX } from '../../theme/breakpoints';

type CategoryTypeFilter = 'all' | 'income' | 'expense';

interface CategoriesTopComponentProps {
	typeFilter: CategoryTypeFilter;
	setTypeFilter: (value: CategoryTypeFilter) => void;
	setIsCreateOpen: (value: boolean) => void;
}

export const CategoriesTopComponent = ({ typeFilter, setTypeFilter, setIsCreateOpen }: CategoriesTopComponentProps) => {
	const { t } = useTranslation();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';
	const isNarrow = useMediaQuery(`(max-width:${XXS_BREAKPOINT_PX}px)`);

	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
				<Box
					sx={{
						display: 'flex',
						flexDirection: isNarrow ? 'column' : 'row',
						justifyContent: 'space-between',
						alignItems: isNarrow ? 'stretch' : 'center',
						gap: 1,
						px: 2,
						py: 1.5,
					}}
				>
					<PillToggleGroup
						options={['all', 'income', 'expense'] as CategoryTypeFilter[]}
						value={typeFilter}
						onChange={setTypeFilter}
						fullWidth={isNarrow}
						gap={0}
						px={1}
					/>
					<Button
						variant="contained"
						color="primary"
						onClick={() => setIsCreateOpen(true)}
						sx={{
							flex: isNarrow ? 'none' : 1,
							width: isNarrow ? '100%' : 'auto',
							minWidth: 0,
							py: isAperture ? undefined : 0,
						}}
					>
						<AddIcon sx={{ fontSize: 16, fontWeight: 600 }} />
						{t('categories.category')}
					</Button>
				</Box>
			</CardContent>
		</Card>
	);
};

import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Card, CardContent } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { PillToggleGroup } from '../common/PillToggleGroup';

type CategoryTypeFilter = 'all' | 'income' | 'expense';

interface CategoriesTopComponentProps {
	typeFilter: CategoryTypeFilter;
	setTypeFilter: (value: CategoryTypeFilter) => void;
	setIsCreateOpen: (value: boolean) => void;
}

export const CategoriesTopComponent = ({ typeFilter, setTypeFilter, setIsCreateOpen }: CategoriesTopComponentProps) => {
	const { t } = useTranslation();

	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
				<Box
					sx={{
						display: 'flex',
						justifyContent: 'space-between',
						alignItems: 'center',
						gap: 1,
						px: 2,
						py: 1.5,
					}}
				>
					<PillToggleGroup
						options={['all', 'income', 'expense'] as CategoryTypeFilter[]}
						value={typeFilter}
						onChange={setTypeFilter}
						gap={0}
						px={1}
					/>
					<Button variant="contained" color="primary" onClick={() => setIsCreateOpen(true)} sx={{ flex: 1, py: 0 }}>
						<AddIcon sx={{ fontSize: 16, fontWeight: 600 }} />
						{t('categories.category')}
					</Button>
				</Box>
			</CardContent>
		</Card>
	);
};

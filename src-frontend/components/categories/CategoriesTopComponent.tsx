import { Box, Card, CardContent } from '@mui/material';
import { PillToggleGroup } from '../common/PillToggleGroup';

type CategoryTypeFilter = 'all' | 'income' | 'expense';

interface CategoriesTopComponentProps {
	typeFilter: CategoryTypeFilter;
	setTypeFilter: (value: CategoryTypeFilter) => void;
}

export const CategoriesTopComponent = ({ typeFilter, setTypeFilter }: CategoriesTopComponentProps) => {
	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent>
				<Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
					<PillToggleGroup
						options={['all', 'income', 'expense'] as CategoryTypeFilter[]}
						value={typeFilter}
						onChange={setTypeFilter}
						fullWidth
						gap={0}
						px={1}
						py={1}
					/>
				</Box>
			</CardContent>
		</Card>
	);
};

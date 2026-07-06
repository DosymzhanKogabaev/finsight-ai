import AddIcon from '@mui/icons-material/Add';
import { Button, Card, CardContent } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface GoalsTopComponentProps {
	setIsCreateOpen: (value: boolean) => void;
}

export const GoalsTopComponent = ({ setIsCreateOpen }: GoalsTopComponentProps) => {
	const { t } = useTranslation();

	return (
		<Card elevation={2} sx={{ mb: 2 }}>
			<CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
				<Button
					variant="contained"
					color="primary"
					fullWidth
					onClick={() => setIsCreateOpen(true)}
					sx={{ px: 2, py: 1.5 }}
				>
					<AddIcon sx={{ fontSize: 16, fontWeight: 600 }} />
					{t('goals.goal')}
				</Button>
			</CardContent>
		</Card>
	);
};

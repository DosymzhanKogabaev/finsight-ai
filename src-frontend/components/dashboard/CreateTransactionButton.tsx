import AddIcon from '@mui/icons-material/Add';
import { Fab } from '@mui/material';
import { useState } from 'react';
import { CreateOrUpdateTransactionModal } from '../common/CreateOrUpdateTransactionModal';
import { useAppDispatch } from '@/src-frontend/redux/hooks';
import { getDashboardSummary } from '@/src-frontend/redux/slices/dashboard/asyncReducers';

interface CreateTransactionButtonProps {
	selectedMonth: string;
}

export const CreateTransactionButton = ({ selectedMonth }: CreateTransactionButtonProps) => {
	const dispatch = useAppDispatch();

	const [isCreateTransactionOpen, setIsCreateTransactionOpen] = useState(false);

	const handleOpenCreateTransaction = () => {
		setIsCreateTransactionOpen(true);
	};

	const handleCloseCreateTransaction = () => {
		setIsCreateTransactionOpen(false);
	};

	const handleTransactionCreated = () => {
		dispatch(getDashboardSummary(selectedMonth));
	};

	return (
		<>
			<Fab
				color="primary"
				aria-label="add"
				onClick={handleOpenCreateTransaction}
				sx={{
					position: 'fixed',
					bottom: 72, // Above bottom navigation
					right: 16,
				}}
			>
				<AddIcon />
			</Fab>
			<CreateOrUpdateTransactionModal
				open={isCreateTransactionOpen}
				onClose={handleCloseCreateTransaction}
				onCreated={handleTransactionCreated}
			/>
		</>
	);
};

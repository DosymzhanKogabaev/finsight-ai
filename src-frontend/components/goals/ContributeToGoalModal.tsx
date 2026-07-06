import CloseIcon from '@mui/icons-material/Close';
import {
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	IconButton,
	TextField,
	Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GoalResponse } from '@/shared';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { contributeToGoal } from '../../redux/slices/goals/asyncReducers';
import { selectContributeToGoalInfo } from '../../redux/slices/goals/goalsSlice';
import { FetchState } from '../../redux/types';

interface ContributeToGoalModalProps {
	open: boolean;
	onClose: () => void;
	onContributed: () => void;
	goal: GoalResponse | null;
}

export const ContributeToGoalModal = ({ open, onClose, onContributed, goal }: ContributeToGoalModalProps) => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const contributeInfo = useAppSelector(selectContributeToGoalInfo);
	const isSaving = contributeInfo.status === FetchState.LOADING;

	const [amount, setAmount] = useState('');

	useEffect(() => {
		if (open) {
			setAmount('');
		}
	}, [open]);

	const handleSave = async () => {
		if (!goal) return;
		const amountValue = Math.round(parseFloat(amount) * 100);
		if (!amountValue || amountValue <= 0) return;

		await dispatch(contributeToGoal({ id: goal.id, body: { amount: amountValue } })).unwrap();

		onContributed();
		onClose();
	};

	const isSaveDisabled = !amount || parseFloat(amount) <= 0 || isSaving;

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
			<DialogContent sx={{ p: 3 }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
					<Typography variant="h1">{t('goals.contributeTitle')}</Typography>
					<IconButton onClick={onClose} disabled={isSaving}>
						<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
					</IconButton>
				</Box>

				<TextField
					fullWidth
					type="number"
					label={t('goals.amount')}
					value={amount}
					onChange={(e) => setAmount(e.target.value)}
					inputProps={{ min: 0, step: '0.01' }}
					autoFocus
				/>
			</DialogContent>

			<DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
				<Button variant="outlined" onClick={onClose} disabled={isSaving}>
					{t('common.cancel')}
				</Button>
				<Button
					variant="contained"
					onClick={handleSave}
					disabled={isSaveDisabled}
					startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
				>
					{t('common.save')}
				</Button>
			</DialogActions>
		</Dialog>
	);
};

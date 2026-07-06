import { Box, Card, CardContent, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { GoalResponse } from '@/shared';
import { ContributeToGoalModal } from '../components/goals/ContributeToGoalModal';
import { CreateOrUpdateGoalModal } from '../components/goals/CreateOrUpdateGoalModal';
import { GoalCard } from '../components/goals/GoalCard';
import { GoalsTopComponent } from '../components/goals/GoalsTopComponent';
import { PageStateHandler } from '../components/common/PageStateHandler';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { getGoals } from '../redux/slices/goals/asyncReducers';
import { selectGetGoalsInfo, selectGoals } from '../redux/slices/goals/goalsSlice';

export const Goals = () => {
	const { t } = useTranslation();
	const dispatch = useAppDispatch();

	const goals = useAppSelector(selectGoals);
	const goalsInfo = useAppSelector(selectGetGoalsInfo);

	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedGoal, setSelectedGoal] = useState<GoalResponse | null>(null);

	const [isContributeOpen, setIsContributeOpen] = useState(false);
	const [contributeGoal, setContributeGoal] = useState<GoalResponse | null>(null);

	useEffect(() => {
		dispatch(getGoals());
	}, [dispatch]);

	const handleOpenCreate = () => {
		setSelectedGoal(null);
		setIsModalOpen(true);
	};

	const handleOpenEdit = (goal: GoalResponse) => {
		setSelectedGoal(goal);
		setIsModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setSelectedGoal(null);
	};

	const handleOpenContribute = (goal: GoalResponse) => {
		setContributeGoal(goal);
		setIsContributeOpen(true);
	};

	const handleCloseContribute = () => {
		setIsContributeOpen(false);
		setContributeGoal(null);
	};

	const handleChanged = () => {
		dispatch(getGoals());
	};

	return (
		<PageStateHandler fetchInfo={goalsInfo} showLoadingCondition={!goals.length}>
			<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
				<Typography variant="h1">{t('goals.title')}</Typography>
			</Box>

			<GoalsTopComponent setIsCreateOpen={handleOpenCreate} />

			{goals.length === 0 && (
				<Card elevation={2}>
					<CardContent>
						<Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
							{t('goals.noGoals')}
						</Typography>
					</CardContent>
				</Card>
			)}

			{goals.map((goal) => (
				<GoalCard
					key={goal.id}
					goal={goal}
					onClick={() => handleOpenEdit(goal)}
					onContribute={() => handleOpenContribute(goal)}
				/>
			))}

			<CreateOrUpdateGoalModal
				open={isModalOpen}
				onClose={handleCloseModal}
				onSaved={handleChanged}
				goal={selectedGoal}
			/>

			<ContributeToGoalModal
				open={isContributeOpen}
				onClose={handleCloseContribute}
				onContributed={handleChanged}
				goal={contributeGoal}
			/>
		</PageStateHandler>
	);
};

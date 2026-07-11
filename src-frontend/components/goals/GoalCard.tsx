import AddIcon from '@mui/icons-material/Add';
import { alpha, Avatar, Box, Button, Card, CardContent, LinearProgress, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { GoalResponse } from '@/shared';
import { formatAmount, getCategoryIconComponent } from '../../utils';

interface GoalCardProps {
	goal: GoalResponse;
	onClick?: () => void;
	onContribute?: () => void;
}

const formatTargetDate = (unixSeconds: number) => {
	return new Date(unixSeconds * 1000).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const GoalCard = ({ goal, onClick, onContribute }: GoalCardProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const IconComponent = getCategoryIconComponent(goal.category.icon || null, goal.category.type);
	const color = goal.category.color || theme.palette.primary.main;

	const percent = Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100));

	return (
		<Card elevation={2} sx={{ mb: 1.5 }}>
			<CardContent
				onClick={onClick}
				sx={{
					cursor: onClick ? 'pointer' : 'default',
					'&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
				}}
			>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
					<Avatar sx={{ bgcolor: theme.custom?.tintedAvatars ? alpha(color, 0.15) : color, width: 44, height: 44 }}>
						<IconComponent sx={{ fontSize: 24, color: theme.custom?.tintedAvatars ? color : '#fff' }} />
					</Avatar>
					<Box sx={{ flex: 1, minWidth: 0 }}>
						<Typography variant="body1" noWrap>
							{goal.category.name}
						</Typography>
						<Typography variant="body2" color="text.secondary">
							{goal.target_date ? formatTargetDate(goal.target_date) : t('goals.noTargetDate')}
						</Typography>
					</Box>
				</Box>

				<LinearProgress
					variant="determinate"
					value={percent}
					sx={{
						height: 8,
						borderRadius: 4,
						bgcolor: alpha(color, 0.15),
						'& .MuiLinearProgress-bar': { bgcolor: color, borderRadius: 4 },
					}}
				/>

				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
					<Typography variant="body2" color="text.secondary">
						{formatAmount(goal.current_amount, { currency: goal.currency })} /{' '}
						{formatAmount(goal.target_amount, { currency: goal.currency })}
					</Typography>
					<Typography variant="body2" sx={{ fontWeight: 600 }}>
						{percent}%
					</Typography>
				</Box>

				{onContribute && (
					<Button
						variant="outlined"
						size="small"
						fullWidth
						startIcon={<AddIcon sx={{ fontSize: 16 }} />}
						onClick={(e) => {
							e.stopPropagation();
							onContribute();
						}}
						sx={{ mt: 1.5 }}
					>
						{t('goals.contribute')}
					</Button>
				)}
			</CardContent>
		</Card>
	);
};

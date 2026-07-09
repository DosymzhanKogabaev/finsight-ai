import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Avatar, Box, Chip, Theme, Typography, useTheme } from '@mui/material';
import { Insight, InsightType } from '@/shared';

interface InsightCardProps {
	insight: Insight;
}

const getInsightVisuals = (type: InsightType, theme: Theme) => {
	switch (type) {
		case 'warning':
			return { icon: WarningAmberIcon, color: theme.palette.warning.main };
		case 'positive':
			return { icon: CheckCircleOutlineIcon, color: theme.palette.success.main };
		case 'saving_opportunity':
			return { icon: SavingsOutlinedIcon, color: theme.palette.success.main };
		case 'goal_progress':
			return { icon: FlagOutlinedIcon, color: theme.palette.info.main };
		case 'spending_change':
		default:
			return { icon: TrendingUpIcon, color: theme.palette.text.secondary };
	}
};

export const InsightCard = ({ insight }: InsightCardProps) => {
	const theme = useTheme();
	const { icon: IconComponent, color } = getInsightVisuals(insight.type, theme);

	return (
		<Box sx={{ display: 'flex', gap: 1.5, py: 1.5 }}>
			<Avatar sx={{ bgcolor: `${color}1F`, color, width: 36, height: 36 }}>
				<IconComponent sx={{ fontSize: 20 }} />
			</Avatar>
			<Box sx={{ flex: 1, minWidth: 0 }}>
				{insight.category && (
					<Chip label={insight.category} size="small" sx={{ mb: 0.5, height: 20, fontSize: 11 }} />
				)}
				<Typography variant="body2" color="text.primary">
					{insight.message}
				</Typography>
			</Box>
		</Box>
	);
};

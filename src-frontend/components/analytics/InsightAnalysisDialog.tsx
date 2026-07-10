import CloseIcon from '@mui/icons-material/Close';
import { Box, Dialog, DialogContent, IconButton, Typography } from '@mui/material';
import { InsightAnalysisResponse } from '@/shared';
import { InsightsResults } from './InsightsResults';

interface InsightAnalysisDialogProps {
	analysis: InsightAnalysisResponse | null;
	onClose: () => void;
}

export const InsightAnalysisDialog = ({ analysis, onClose }: InsightAnalysisDialogProps) => {
	return (
		<Dialog open={analysis !== null} onClose={onClose} fullScreen>
			<DialogContent sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
				<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
					<Typography variant="h1">{analysis?.period.label}</Typography>
					<IconButton onClick={onClose}>
						<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
					</IconButton>
				</Box>

				{analysis && <InsightsResults result={analysis} />}
			</DialogContent>
		</Dialog>
	);
};

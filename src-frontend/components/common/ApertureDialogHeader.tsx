import CloseIcon from '@mui/icons-material/Close';
import { Box, IconButton, Typography } from '@mui/material';

interface ApertureDialogHeaderProps {
	title: string;
	onClose: () => void;
	closeDisabled?: boolean;
	rightAction?: {
		label: string;
		onClick: () => void;
		disabled?: boolean;
	};
}

/**
 * Aperture-skin modal header: X (left) / title (center) / optional text
 * action (right) — replacing Classic's "title left, X right" row.
 */
export const ApertureDialogHeader = ({ title, onClose, closeDisabled, rightAction }: ApertureDialogHeaderProps) => {
	return (
		<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
			<IconButton onClick={onClose} disabled={closeDisabled} sx={{ ml: -1 }}>
				<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
			</IconButton>
			<Typography variant="h4" sx={{ fontWeight: 700 }}>
				{title}
			</Typography>
			{rightAction ? (
				<Box
					component="button"
					onClick={rightAction.onClick}
					disabled={rightAction.disabled}
					sx={{
						background: 'none',
						border: 'none',
						cursor: rightAction.disabled ? 'default' : 'pointer',
						color: rightAction.disabled ? 'text.disabled' : 'primary.main',
						fontWeight: 700,
						fontSize: '1rem',
						fontFamily: 'inherit',
						p: 0,
					}}
				>
					{rightAction.label}
				</Box>
			) : (
				<Box sx={{ width: 40 }} />
			)}
		</Box>
	);
};

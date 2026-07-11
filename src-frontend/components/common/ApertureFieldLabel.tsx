import { Typography } from '@mui/material';
import { ReactNode } from 'react';

interface ApertureFieldLabelProps {
	children: ReactNode;
}

/**
 * Aperture-skin field caption: uppercase label rendered above a field,
 * replacing MUI's internal floating label for that skin.
 */
export const ApertureFieldLabel = ({ children }: ApertureFieldLabelProps) => {
	return (
		<Typography
			variant="caption"
			sx={{
				display: 'block',
				textTransform: 'uppercase',
				letterSpacing: 0.5,
				fontWeight: 600,
				color: 'text.secondary',
				mb: 0.75,
			}}
		>
			{children}
		</Typography>
	);
};

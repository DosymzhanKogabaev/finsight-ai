import { Box, Card, CardContent, Tooltip, useTheme } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

interface MenuRowProps {
	icon: ReactNode;
	iconColor: string;
	onClick?: () => void;
	comingSoon?: boolean;
	hideChevron?: boolean;
	children: ReactNode;
}

/**
 * Shared tappable-row shell used across Account and Profile: tinted/solid
 * icon square, a content slot (single label, or label+value), and an
 * optional trailing chevron. `children` controls the text content so this
 * fits both a single bold label (Account) and a caption+value pair (Profile).
 */
export const MenuRow = ({ icon, iconColor, onClick, comingSoon, hideChevron, children }: MenuRowProps) => {
	const { t } = useTranslation();
	const theme = useTheme();

	const row = (
		<Card elevation={2}>
			<CardContent
				onClick={onClick}
				sx={{
					display: 'flex',
					alignItems: 'center',
					gap: 1.5,
					cursor: onClick ? 'pointer' : 'default',
					'&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
					'&:last-child': { pb: 2 },
				}}
			>
				<Box
					sx={{
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						width: 40,
						height: 40,
						borderRadius: '12px',
						bgcolor: theme.custom?.tintedAvatars ? alpha(iconColor, 0.15) : iconColor,
						color: theme.custom?.tintedAvatars ? iconColor : '#fff',
						flexShrink: 0,
					}}
				>
					{icon}
				</Box>
				<Box sx={{ minWidth: 0, flex: 1 }}>{children}</Box>
				{onClick && !hideChevron && <ChevronRightIcon sx={{ color: 'text.secondary' }} />}
			</CardContent>
		</Card>
	);

	return comingSoon ? <Tooltip title={t('common.comingSoon')}>{row}</Tooltip> : row;
};

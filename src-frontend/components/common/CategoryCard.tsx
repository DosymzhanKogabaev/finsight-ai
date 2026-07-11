import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { CategoryResponse } from '@/shared';
import {
	Avatar,
	Box,
	Card,
	ListItem,
	ListItemAvatar,
	ListItemProps,
	ListItemText,
	Typography,
	useTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { getCategoryIconComponent } from '../../utils';

interface CategoryCardProps {
	category: CategoryResponse;
	/**
	 * Optional props to customize the underlying MUI ListItem
	 */
	listItemProps?: ListItemProps;
	/**
	 * Optional click handler for the category card
	 */
	onClick?: () => void;
	/**
	 * When true, shows a lock icon indicating the category cannot be edited
	 */
	isSystem?: boolean;
}

export const CategoryCard = ({ category, listItemProps, onClick, isSystem = false }: CategoryCardProps) => {
	const theme = useTheme();
	const IconComponent = getCategoryIconComponent(category.icon || null, category.type);
	const avatarColor = category.color || theme.palette.primary.main;

	return (
		<Card elevation={2} sx={{ mb: 1, opacity: isSystem ? 0.75 : 1 }}>
			<ListItem
				{...listItemProps}
				{...(onClick ? { onClick } : {})}
				sx={{
					px: 2,
					py: 1.5,
					cursor: onClick ? 'pointer' : 'default',
					'&:hover': onClick ? { bgcolor: 'action.hover' } : undefined,
					...(listItemProps?.sx || {}),
				}}
			>
				<ListItemAvatar>
					<Avatar
						sx={{
							bgcolor: theme.custom?.tintedAvatars ? alpha(avatarColor, 0.15) : avatarColor,
							width: 48,
							height: 48,
						}}
					>
						<IconComponent sx={{ fontSize: 28, color: theme.custom?.tintedAvatars ? avatarColor : '#fff' }} />
					</Avatar>
				</ListItemAvatar>
				<ListItemText
					primary={<Typography variant="body1">{category.name}</Typography>}
					secondary={
						<Typography variant="body2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
							{category.type}
						</Typography>
					}
				/>
				{isSystem && (
					<Box sx={{ display: 'flex', alignItems: 'center' }}>
						<LockOutlinedIcon sx={{ fontSize: 18, color: 'text.disabled' }} />
					</Box>
				)}
			</ListItem>
		</Card>
	);
};

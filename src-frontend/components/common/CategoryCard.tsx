import { CategoryResponse } from '@/shared';
import {
	Avatar,
	Card,
	ListItem,
	ListItemAvatar,
	ListItemProps,
	ListItemText,
	Typography,
	useTheme,
} from '@mui/material';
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
}

export const CategoryCard = ({ category, listItemProps, onClick }: CategoryCardProps) => {
	const theme = useTheme();
	const IconComponent = getCategoryIconComponent(category.icon || null, category.type);

	return (
		<Card elevation={2} sx={{ mb: 1 }}>
			<ListItem
				{...listItemProps}
				{...(onClick ? { onClick } : {})}
				sx={{
					px: 2,
					py: 1.5,
					cursor: onClick ? 'pointer' : 'default',
					...(listItemProps?.sx || {}),
				}}
			>
				<ListItemAvatar>
					<Avatar
						sx={{
							bgcolor: category.color || theme.palette.primary.main,
							width: 48,
							height: 48,
						}}
					>
						<IconComponent sx={{ fontSize: 28 }} />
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
			</ListItem>
		</Card>
	);
};

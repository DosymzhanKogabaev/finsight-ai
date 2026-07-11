import { TransactionResponse } from '@/shared';
import {
	Avatar,
	Box,
	ListItem,
	ListItemAvatar,
	ListItemProps,
	ListItemText,
	Typography,
	useTheme as useMuiTheme,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { formatTransactionAmount, getCategoryIconComponent } from '../../utils';

interface TransactionCardProps {
	transaction: TransactionResponse;
	/**
	 * Currency code (e.g., "KZT", "USD") or symbol (e.g., "₸", "$")
	 * If not provided, uses transaction.currency from the transaction
	 */
	currency?: string;
	/**
	 * Text shown under the amount on the right (date or time).
	 * On the Aperture skin this is merged into the subtitle instead.
	 */
	rightLabel: string;
	/**
	 * Optional props to customize the underlying MUI ListItem
	 */
	listItemProps?: ListItemProps;
	/**
	 * Optional click handler for the transaction card
	 */
	onClick?: () => void;
}

export const TransactionCard = ({
	transaction,
	currency,
	rightLabel,
	listItemProps,
	onClick,
}: TransactionCardProps) => {
	const displayCurrency = currency || transaction.currency || 'KZT';
	const theme = useMuiTheme();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';

	// Defensive check for category - handle cases where category might be undefined/null
	const category = transaction.category;
	if (!category) {
		console.error('Transaction missing category:', transaction);
	}

	const categoryType = category?.type || 'expense'; // Default to expense if category is missing
	const isIncome = categoryType === 'income';
	const IconComponent = getCategoryIconComponent(category?.icon || null, categoryType);
	const avatarColor = category?.color || theme.palette.primary.main;
	const categoryName = category?.name || 'Unknown Category';

	const MAX_LENGTH = 40;
	const baseTitle = transaction.title;
	const title = baseTitle.length <= MAX_LENGTH ? baseTitle : `${baseTitle.slice(0, MAX_LENGTH - 1)}…`;

	return (
		<ListItem
			{...listItemProps}
			{...(onClick ? { onClick } : {})}
			sx={{
				px: 0,
				py: 1.5,
				cursor: onClick ? 'pointer' : 'default',
				...(listItemProps?.sx || {}),
			}}
		>
			<ListItemAvatar>
				{isAperture ? (
					<Box
						sx={{
							width: 40,
							height: 40,
							borderRadius: 2,
							bgcolor: alpha(avatarColor, 0.15),
							display: 'flex',
							alignItems: 'center',
							justifyContent: 'center',
						}}
					>
						<IconComponent sx={{ fontSize: 20, color: avatarColor }} />
					</Box>
				) : (
					<Avatar
						sx={{
							bgcolor: avatarColor,
							width: 44,
							height: 44,
						}}
					>
						<IconComponent sx={{ fontSize: 24, color: '#fff' }} />
					</Avatar>
				)}
			</ListItemAvatar>
			<ListItemText
				primary={<Typography variant="body1">{title}</Typography>}
				secondary={
					<Typography variant="body2" color="text.secondary">
						{isAperture ? `${categoryName} · ${rightLabel}` : categoryName}
					</Typography>
				}
			/>
			<Box sx={{ textAlign: 'right' }}>
				<Typography
					variant="body1"
					sx={{
						color: isIncome ? 'success.main' : 'text.primary',
					}}
				>
					{formatTransactionAmount(transaction.amount, categoryType, displayCurrency)}
				</Typography>
				{!isAperture && (
					<Typography variant="body2" color="text.secondary">
						{rightLabel}
					</Typography>
				)}
			</Box>
		</ListItem>
	);
};

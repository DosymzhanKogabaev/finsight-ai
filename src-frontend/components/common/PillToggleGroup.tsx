import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';

export interface PillToggleOption<T extends string = string> {
	value: T;
	label?: string; // If not provided, will use i18n key: `transactions.${value}`
}

interface PillToggleGroupProps<T extends string = string> {
	options: PillToggleOption<T>[] | T[];
	value: T;
	onChange: (value: T) => void;
	/**
	 * i18n namespace for labels (default: 'transactions')
	 * Only used if options are strings or labels are not provided
	 */
	i18nNamespace?: string;
	/**
	 * Full width container (default: false)
	 */
	fullWidth?: boolean;
	/**
	 * Gap between buttons (default: 0 for connected look)
	 */
	gap?: number;
	/**
	 * Padding y (default: 0)
	 */
	py?: number;

	/**
	 * Padding x (default: 0)
	 */
	px?: number;
}

export const PillToggleGroup = <T extends string = string>({
	options,
	value,
	onChange,
	i18nNamespace = 'transactions',
	fullWidth = false,
	gap = 0,
	py = 0,
	px = 0,
}: PillToggleGroupProps<T>) => {
	const { t } = useTranslation();

	// Normalize options to always have value and label
	const normalizedOptions: PillToggleOption<T>[] = options.map((option) => {
		if (typeof option === 'string') {
			return {
				value: option as T,
				label: t(`${i18nNamespace}.${option}`),
			};
		}
		return {
			...option,
			label: option.label || t(`${i18nNamespace}.${option.value}`),
		};
	});

	return (
		<Box sx={{ display: 'flex', gap, width: fullWidth ? '100%' : 'auto' }}>
			{normalizedOptions.map((option, index) => {
				const isSelected = value === option.value;
				const isFirst = index === 0;
				const isLast = index === normalizedOptions.length - 1;

				return (
					<Button
						key={option.value}
						onClick={() => onChange(option.value)}
						variant={isSelected ? 'contained' : 'outlined'}
						sx={{
							borderRadius: '20px',
							borderTopLeftRadius: isFirst ? 8 : 0,
							borderBottomLeftRadius: isFirst ? 8 : 0,
							borderTopRightRadius: isLast ? 8 : 0,
							borderBottomRightRadius: isLast ? 8 : 0,
							px: px,
							py: py,
							textTransform: 'none',
							fontWeight: isSelected ? 600 : 400,
							backgroundColor: isSelected ? 'primary.light' : 'action.hover',
							color: isSelected ? 'primary.contrastText' : 'text.secondary',
							borderColor: isSelected ? 'transparent' : 'divider',
							boxShadow: 'none',
							flex: fullWidth ? 1 : 'none',
							'&:hover': {
								backgroundColor: isSelected ? 'primary.light' : 'action.selected',
								borderColor: isSelected ? 'transparent' : 'divider',
								boxShadow: 'none',
							},
						}}
					>
						{option.label}
					</Button>
				);
			})}
		</Box>
	);
};

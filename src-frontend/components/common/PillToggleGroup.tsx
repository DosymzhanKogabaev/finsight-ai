import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../providers/ThemeProvider';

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
	const { skin } = useTheme();
	const isAperture = skin === 'aperture';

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
		<Box
			sx={{
				display: 'flex',
				gap: isAperture ? 0.5 : gap,
				width: fullWidth ? '100%' : 'auto',
				...(isAperture ? { bgcolor: 'action.hover', borderRadius: 999, p: 0.5 } : {}),
			}}
		>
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
							borderRadius: isAperture ? 999 : '20px',
							...(isAperture
								? {}
								: {
										borderTopLeftRadius: isFirst ? 8 : 0,
										borderBottomLeftRadius: isFirst ? 8 : 0,
										borderTopRightRadius: isLast ? 8 : 0,
										borderBottomRightRadius: isLast ? 8 : 0,
									}),
							px,
							py: isAperture ? 0.75 : py,
							textTransform: 'none',
							fontWeight: isSelected ? 600 : 400,
							backgroundColor: isSelected
								? isAperture
									? 'text.primary'
									: 'primary.light'
								: isAperture
									? 'transparent'
									: 'action.hover',
							backgroundImage: isSelected && isAperture ? 'none' : undefined,
							color: isSelected ? (isAperture ? 'background.paper' : 'primary.contrastText') : 'text.secondary',
							border: isAperture ? 'none' : undefined,
							borderColor: isSelected ? 'transparent' : 'divider',
							boxShadow: 'none',
							flex: fullWidth ? 1 : 'none',
							'&:hover': {
								backgroundColor: isSelected
									? isAperture
										? 'text.primary'
										: 'primary.light'
									: isAperture
										? 'transparent'
										: 'action.selected',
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

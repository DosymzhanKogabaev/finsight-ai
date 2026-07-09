import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import {
	Box,
	Button,
	Dialog,
	DialogContent,
	FormControl,
	FormControlLabel,
	FormLabel,
	IconButton,
	Radio,
	RadioGroup,
	TextField,
	Typography,
} from '@mui/material';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export type DateRangePreset = 'lastWeek' | 'lastMonth' | 'last3Months' | 'last6Months' | 'last12Months' | 'custom';

export interface DateRange {
	from: Date;
	to: Date;
}

interface DateRangePickerProps {
	value: DateRange;
	onChange: (range: DateRange) => void;
	/** When true, renders the trigger as a plain borderless row instead of an outlined button */
	borderless?: boolean;
}

const getPresetRange = (preset: DateRangePreset): DateRange => {
	const now = new Date();
	const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

	let from: Date;
	switch (preset) {
		case 'lastWeek':
			from = new Date(now);
			from.setDate(now.getDate() - 7);
			break;
		case 'lastMonth':
			from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
			break;
		case 'last3Months':
			from = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
			break;
		case 'last6Months':
			from = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
			break;
		case 'last12Months':
			from = new Date(now.getFullYear(), now.getMonth() - 12, now.getDate());
			break;
		default:
			// Default to last month
			from = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
	}

	from.setHours(0, 0, 0, 0);
	return { from, to };
};

const formatDateRange = (range: DateRange): string => {
	const formatter = new Intl.DateTimeFormat('en', {
		month: 'long',
		day: 'numeric',
		year: 'numeric',
	});
	return `${formatter.format(range.from)} - ${formatter.format(range.to)}`;
};

export const dateToInputValue = (date: Date): string => {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	const day = String(date.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

const inputValueToDate = (value: string): Date => {
	const [year, month, day] = value.split('-').map(Number);
	return new Date(year, month - 1, day);
};

export const DateRangePicker = ({ value, onChange, borderless = false }: DateRangePickerProps) => {
	const { t } = useTranslation();
	const [open, setOpen] = useState(false);
	const [selectedPreset, setSelectedPreset] = useState<DateRangePreset | null>(null);
	const [customFrom, setCustomFrom] = useState(dateToInputValue(value.from));
	const [customTo, setCustomTo] = useState(dateToInputValue(value.to));
	const [showCustomPicker, setShowCustomPicker] = useState(false);

	useEffect(() => {
		// Detect which preset matches current range (if any)
		const presets: DateRangePreset[] = ['lastWeek', 'lastMonth', 'last3Months', 'last6Months', 'last12Months'];
		for (const preset of presets) {
			const presetRange = getPresetRange(preset);
			if (presetRange.from.getTime() === value.from.getTime() && presetRange.to.getTime() === value.to.getTime()) {
				setSelectedPreset(preset);
				setShowCustomPicker(false);
				return;
			}
		}
		setSelectedPreset('custom');
		setShowCustomPicker(true);
	}, [value]);

	const handleOpen = () => {
		setOpen(true);
	};

	const handleClose = () => {
		setOpen(false);
		setShowCustomPicker(selectedPreset === 'custom');
	};

	const handlePresetChange = (preset: DateRangePreset) => {
		setSelectedPreset(preset);
		if (preset === 'custom') {
			setShowCustomPicker(true);
		} else {
			setShowCustomPicker(false);
			const range = getPresetRange(preset);
			onChange(range);
			setCustomFrom(dateToInputValue(range.from));
			setCustomTo(dateToInputValue(range.to));
		}
	};

	const handleCustomDateChange = () => {
		const from = inputValueToDate(customFrom);
		const to = inputValueToDate(customTo);
		from.setHours(0, 0, 0, 0);
		to.setHours(23, 59, 59, 999);

		if (from <= to) {
			onChange({ from, to });
		}
	};

	const handleApply = () => {
		if (selectedPreset === 'custom') {
			handleCustomDateChange();
		}
		handleClose();
	};

	const trigger = borderless ? (
		<Box
			onClick={handleOpen}
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 1.5,
				px: 2,
				py: 1.5,
				cursor: 'pointer',
				'&:hover': { bgcolor: 'action.hover' },
			}}
		>
			<CalendarTodayIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
			<Typography variant="body2" color="text.primary" sx={{ flex: 1, textAlign: 'left' }}>
				{formatDateRange(value)}
			</Typography>
			<ChevronRightIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
		</Box>
	) : (
		<Button
			variant="outlined"
			onClick={handleOpen}
			fullWidth
			sx={{
				display: 'flex',
				alignItems: 'center',
				gap: 1.5,
				px: 2,
				py: 1.5,
				justifyContent: 'flex-start',
				textTransform: 'none',
			}}
		>
			<CalendarTodayIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
			<Typography variant="body2" sx={{ flex: 1, textAlign: 'left' }}>
				{formatDateRange(value)}
			</Typography>
			<ChevronRightIcon sx={{ fontSize: 20, color: 'text.secondary' }} />
		</Button>
	);

	return (
		<>
			{trigger}

			<Dialog open={open} onClose={handleClose} fullScreen>
				<DialogContent
					sx={{ p: 3, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}
				>
					<Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
						<Box sx={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
							<Typography variant="h1">{t('transactions.selectDateRange')}</Typography>
							<IconButton onClick={handleClose}>
								<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
							</IconButton>
						</Box>

						<FormControl>
							<FormLabel>{t('transactions.quickSelect')}</FormLabel>
							<RadioGroup
								value={selectedPreset || ''}
								onChange={(e) => handlePresetChange(e.target.value as DateRangePreset)}
							>
								<FormControlLabel value="lastWeek" control={<Radio />} label={t('transactions.lastWeek')} />
								<FormControlLabel value="lastMonth" control={<Radio />} label={t('transactions.lastMonth')} />
								<FormControlLabel value="last3Months" control={<Radio />} label={t('transactions.last3Months')} />
								<FormControlLabel value="last6Months" control={<Radio />} label={t('transactions.last6Months')} />
								<FormControlLabel value="last12Months" control={<Radio />} label={t('transactions.last12Months')} />
							</RadioGroup>
						</FormControl>

						<Box>
							<Button
								variant="outlined"
								fullWidth
								onClick={() => {
									const customPreset: DateRangePreset = 'custom';
									setSelectedPreset(customPreset);
									setShowCustomPicker(true);
									handlePresetChange(customPreset);
								}}
								sx={{
									display: 'flex',
									alignItems: 'center',
									justifyContent: 'space-between',
									px: 2,
									py: 1.5,
									textTransform: 'none',
								}}
							>
								<Typography variant="body1">{t('transactions.forAPeriod')}</Typography>
								<ChevronRightIcon sx={{ fontSize: 20 }} />
							</Button>

							{showCustomPicker && (
								<Box sx={{ mt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
									<TextField
										fullWidth
										label={t('transactions.fromDate')}
										type="date"
										value={customFrom}
										onChange={(e) => {
											setCustomFrom(e.target.value);
											setSelectedPreset('custom');
										}}
										onBlur={handleCustomDateChange}
										InputLabelProps={{ shrink: true }}
									/>
									<TextField
										fullWidth
										label={t('transactions.toDate')}
										type="date"
										value={customTo}
										onChange={(e) => {
											setCustomTo(e.target.value);
											setSelectedPreset('custom');
										}}
										onBlur={handleCustomDateChange}
										InputLabelProps={{ shrink: true }}
									/>
								</Box>
							)}
						</Box>
					</Box>
					<Button variant="contained" fullWidth onClick={handleApply}>
						{t('common.confirm')}
					</Button>
				</DialogContent>
			</Dialog>
		</>
	);
};

import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { Box, Button, CircularProgress, DialogActions } from '@mui/material';
import { useTranslation } from 'react-i18next';

interface ModalFooterDeleteConfig {
	isEditing: boolean;
	confirmDelete: boolean;
	confirmLabel: string;
	isDeleting: boolean;
	onRequestDelete: () => void;
	onCancelDelete: () => void;
	onConfirmDelete: () => void;
}

interface ModalFooterProps {
	isAperture: boolean;
	onClose: () => void;
	primaryLabel: string;
	onPrimary: () => void;
	primaryDisabled?: boolean;
	primaryLoading?: boolean;
	/** Classic-only Save button label; defaults to common.save (Aperture always uses primaryLabel). */
	classicPrimaryLabel?: string;
	/** Omit entirely for modals with no delete flow (e.g. Contribute, Edit Profile). */
	deleteConfig?: ModalFooterDeleteConfig;
}

/**
 * Shared footer for the app's fullScreen-on-Aperture / centered-on-Classic
 * modal pattern: single full-width gradient button (Aperture) vs. Cancel +
 * Save pair (Classic), with an optional two-step delete flow shared by the
 * Category/Goal/Transaction "editable list item" modals.
 */
export const ModalFooter = ({
	isAperture,
	onClose,
	primaryLabel,
	onPrimary,
	primaryDisabled,
	primaryLoading,
	classicPrimaryLabel,
	deleteConfig,
}: ModalFooterProps) => {
	const { t } = useTranslation();
	const confirmDelete = deleteConfig?.confirmDelete ?? false;
	const isDeleting = deleteConfig?.isDeleting ?? false;
	const busy = !!primaryLoading || isDeleting;

	return (
		<DialogActions
			sx={
				isAperture
					? { px: 3, pb: 3, gap: 1, flexDirection: 'column', alignItems: 'stretch' }
					: {
							px: 3,
							pb: 3,
							gap: 1,
							justifyContent: deleteConfig?.isEditing && !confirmDelete ? 'space-between' : 'flex-end',
						}
			}
		>
			{deleteConfig?.isEditing && !confirmDelete && !isAperture && (
				<Button
					variant="outlined"
					color="error"
					startIcon={<DeleteOutlineIcon />}
					onClick={deleteConfig.onRequestDelete}
					disabled={busy}
				>
					{t('common.delete')}
				</Button>
			)}

			{deleteConfig?.isEditing && confirmDelete && (
				<Box sx={{ display: 'flex', gap: 1, flex: 1 }}>
					<Button
						variant="contained"
						color="error"
						onClick={deleteConfig.onConfirmDelete}
						disabled={isDeleting}
						startIcon={isDeleting ? <CircularProgress size={16} color="inherit" /> : undefined}
						sx={{ flex: 1 }}
					>
						{deleteConfig.confirmLabel}
					</Button>
					<Button variant="outlined" onClick={deleteConfig.onCancelDelete} disabled={isDeleting}>
						{t('common.cancel')}
					</Button>
				</Box>
			)}

			{!confirmDelete && isAperture && (
				<>
					<Button
						fullWidth
						variant="contained"
						onClick={onPrimary}
						disabled={primaryDisabled || busy}
						startIcon={primaryLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
						sx={{ py: 1.5 }}
					>
						{primaryLabel}
					</Button>
					{deleteConfig?.isEditing && (
						<Button
							fullWidth
							onClick={deleteConfig.onRequestDelete}
							disabled={busy}
							sx={{ color: 'error.main', fontWeight: 600 }}
						>
							{t('common.delete')}
						</Button>
					)}
				</>
			)}

			{!confirmDelete && !isAperture && (
				<Box sx={{ display: 'flex', gap: 1 }}>
					<Button variant="outlined" onClick={onClose} disabled={busy}>
						{t('common.cancel')}
					</Button>
					<Button
						variant="contained"
						onClick={onPrimary}
						disabled={primaryDisabled || busy}
						startIcon={primaryLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
					>
						{classicPrimaryLabel || t('common.save')}
					</Button>
				</Box>
			)}
		</DialogActions>
	);
};

import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import CloseIcon from '@mui/icons-material/Close';
import {
	Alert,
	Avatar,
	Box,
	Button,
	CircularProgress,
	Dialog,
	DialogActions,
	DialogContent,
	Divider,
	IconButton,
	TextField,
	Typography,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme as useAppTheme } from '../../providers/ThemeProvider';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { updateProfile, uploadAvatar } from '../../redux/slices/user/asyncReducers';
import { selectCurrentUser, selectUpdateProfileInfo, selectUploadAvatarInfo } from '../../redux/slices/user/userSlice';
import { FetchState } from '../../redux/types';
import { getAvatarUrl, getErrorMessage, getInitials, validateEmail, validateFullName } from '../../utils';
import { ApertureDialogHeader } from '../common/ApertureDialogHeader';
import { ApertureFieldLabel } from '../common/ApertureFieldLabel';

interface EditProfileModalProps {
	open: boolean;
	onClose: () => void;
}

export const EditProfileModal = ({ open, onClose }: EditProfileModalProps) => {
	const { t } = useTranslation();
	const theme = useTheme();
	const { skin } = useAppTheme();
	const isAperture = skin === 'aperture';
	const dispatch = useAppDispatch();
	const fileInputRef = useRef<HTMLInputElement>(null);

	const currentUser = useAppSelector(selectCurrentUser);
	const updateInfo = useAppSelector(selectUpdateProfileInfo);
	const avatarInfo = useAppSelector(selectUploadAvatarInfo);
	const isSaving = updateInfo.status === FetchState.LOADING;
	const isUploadingAvatar = avatarInfo.status === FetchState.LOADING;

	const [fullName, setFullName] = useState('');
	const [email, setEmail] = useState('');
	const [fullNameError, setFullNameError] = useState<string | null>(null);
	const [emailError, setEmailError] = useState<string | null>(null);
	const [saveError, setSaveError] = useState<string | null>(null);

	useEffect(() => {
		if (open && currentUser) {
			setFullName(currentUser.full_name);
			setEmail(currentUser.email);
			setFullNameError(null);
			setEmailError(null);
			setSaveError(null);
		}
	}, [open, currentUser]);

	const handleAvatarFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		e.target.value = '';
		if (!file) return;

		try {
			await dispatch(uploadAvatar(file)).unwrap();
		} catch (err) {
			setSaveError(getErrorMessage(err));
		}
	};

	const handleSave = async () => {
		const nameValidation = validateFullName(fullName, t);
		const emailValidation = validateEmail(email, t);
		setFullNameError(nameValidation);
		setEmailError(emailValidation);
		if (nameValidation || emailValidation) return;

		setSaveError(null);
		try {
			await dispatch(updateProfile({ full_name: fullName.trim(), email: email.trim() })).unwrap();
			onClose();
		} catch (err) {
			setSaveError(getErrorMessage(err));
		}
	};

	return (
		<Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth fullScreen={isAperture}>
			<DialogContent sx={{ p: 3 }}>
				{isAperture ? (
					<>
						<ApertureDialogHeader
							title={t('profile.editProfile')}
							onClose={onClose}
							closeDisabled={isSaving}
							rightAction={{ label: t('common.save'), onClick: handleSave, disabled: isSaving }}
						/>
						<Divider sx={{ mb: 3 }} />
					</>
				) : (
					<Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
						<Typography variant="h1">{t('profile.editProfile')}</Typography>
						<IconButton onClick={onClose} disabled={isSaving}>
							<CloseIcon sx={{ fontSize: 24, color: 'text.secondary' }} />
						</IconButton>
					</Box>
				)}

				{saveError && (
					<Alert severity="error" sx={{ mb: 2 }}>
						{saveError}
					</Alert>
				)}

				<input
					ref={fileInputRef}
					type="file"
					accept="image/png,image/jpeg,image/webp"
					hidden
					onChange={handleAvatarFileChange}
				/>

				<Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
					<Box sx={{ position: 'relative' }}>
						<Avatar
							src={getAvatarUrl(currentUser?.avatar_url)}
							sx={{
								width: 96,
								height: 96,
								bgcolor: theme.custom?.tintedAvatars ? alpha(theme.palette.primary.main, 0.15) : 'primary.main',
								color: theme.custom?.tintedAvatars ? 'primary.main' : '#fff',
							}}
						>
							<Typography variant="h4" sx={{ fontWeight: 700 }}>
								{getInitials(currentUser?.full_name)}
							</Typography>
						</Avatar>
						<IconButton
							onClick={() => fileInputRef.current?.click()}
							disabled={isUploadingAvatar}
							sx={{
								position: 'absolute',
								bottom: -2,
								right: -2,
								bgcolor: 'primary.main',
								color: '#fff',
								width: 32,
								height: 32,
								'&:hover': { bgcolor: 'primary.dark' },
							}}
						>
							{isUploadingAvatar ? <CircularProgress size={16} color="inherit" /> : <CameraAltOutlinedIcon sx={{ fontSize: 18 }} />}
						</IconButton>
					</Box>
					<Button
						variant="text"
						size="small"
						onClick={() => fileInputRef.current?.click()}
						disabled={isUploadingAvatar}
						sx={{ mt: 1 }}
					>
						{t('profile.changePhoto')}
					</Button>
				</Box>

				{isAperture && <ApertureFieldLabel>{t('auth.fullName')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('auth.fullName') })}
					value={fullName}
					onChange={(e) => setFullName(e.target.value)}
					error={!!fullNameError}
					helperText={fullNameError}
					sx={{ mb: 3 }}
				/>

				{isAperture && <ApertureFieldLabel>{t('auth.email')}</ApertureFieldLabel>}
				<TextField
					fullWidth
					{...(isAperture ? { hiddenLabel: true } : { label: t('auth.email') })}
					value={email}
					onChange={(e) => setEmail(e.target.value)}
					error={!!emailError}
					helperText={emailError}
					sx={{ mb: isAperture ? 0 : 3 }}
				/>
			</DialogContent>

			<DialogActions sx={isAperture ? { px: 3, pb: 3 } : { px: 3, pb: 3, gap: 1 }}>
				{isAperture ? (
					<Button
						fullWidth
						variant="contained"
						onClick={handleSave}
						disabled={isSaving}
						startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
						sx={{ py: 1.5 }}
					>
						{t('profile.saveChanges')}
					</Button>
				) : (
					<>
						<Button variant="outlined" onClick={onClose} disabled={isSaving}>
							{t('common.cancel')}
						</Button>
						<Button
							variant="contained"
							onClick={handleSave}
							disabled={isSaving}
							startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : undefined}
						>
							{t('profile.saveChanges')}
						</Button>
					</>
				)}
			</DialogActions>
		</Dialog>
	);
};

import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import React from 'react';
import { createApertureTheme } from '../theme/apertureTheme';
import { createTheme } from '../theme/theme';
import { useTheme } from './ThemeProvider';

type Props = {
	children?: React.ReactNode;
};

export const MuiThemeProviderWrapper: React.FC<Props> = ({ children }) => {
	const { mode, skin } = useTheme();
	const theme = skin === 'aperture' ? createApertureTheme(mode) : createTheme(mode);

	return <MuiThemeProvider theme={theme}>{children}</MuiThemeProvider>;
};

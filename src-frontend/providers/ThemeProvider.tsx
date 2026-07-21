// import { PlatformsEnum } from '@/src/types/platform';
// import getPlatform from '@/src/utils/getPlatform';
// import { ScreenOrientation } from '@capacitor/screen-orientation';
// import { StatusBar, Style } from '@capacitor/status-bar';
import { PaletteMode } from '@mui/material';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeSkin = 'classic' | 'aperture';

interface ThemeContextType {
	mode: PaletteMode;
	toggleTheme: () => void;
	setMode: (mode: PaletteMode) => void;
	skin: ThemeSkin;
	setSkin: (skin: ThemeSkin) => void;
}

const THEME_KEY = 'theme-preference';
const SKIN_KEY = 'theme-skin';

// Function to get theme from localStorage
const getStoredTheme = (): PaletteMode | null => {
	try {
		const storedTheme = localStorage.getItem(THEME_KEY);
		if (storedTheme === 'light' || storedTheme === 'dark') {
			return storedTheme as PaletteMode;
		}

		return null;
	} catch (error) {
		console.error('Error accessing localStorage:', error);

		return null;
	}
};

// Function to get skin from localStorage
const getStoredSkin = (): ThemeSkin => {
	try {
		const storedSkin = localStorage.getItem(SKIN_KEY);
		if (storedSkin === 'classic' || storedSkin === 'aperture') {
			return storedSkin;
		}

		return 'classic';
	} catch (error) {
		console.error('Error accessing localStorage:', error);

		return 'classic';
	}
};

// Function to save skin to localStorage
const saveSkin = (skin: ThemeSkin): void => {
	try {
		localStorage.setItem(SKIN_KEY, skin);
	} catch (error) {
		console.error('Error saving skin to localStorage:', error);
	}
};

// Function to get system theme preference
const getSystemTheme = (): PaletteMode => {
	if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
		return 'dark';
	}

	return 'light';
};

// Function to save theme to localStorage
const saveTheme = (theme: PaletteMode): void => {
	try {
		localStorage.setItem(THEME_KEY, theme);
	} catch (error) {
		console.error('Error saving theme to localStorage:', error);
	}
};

const ThemeContext = createContext<ThemeContextType | null>(null);

export const ThemeProvider: React.FC<{
	children: React.ReactNode;
}> = ({ children }) => {
	// Initialize with stored theme or system preference
	const [mode, setModeState] = useState<PaletteMode>(() => {
		const storedTheme = getStoredTheme();
		if (storedTheme) return storedTheme;

		return getSystemTheme();
	});

	// Listen for system theme changes
	useEffect(() => {
		const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

		const handleSystemThemeChange = (e: MediaQueryListEvent) => {
			// Only change theme if user hasn't explicitly set a preference.
			// Uses the raw state setter (not the persisting setMode below) so this
			// stays a live, un-pinned reflection of the OS setting rather than
			// locking in a "preference" the user never actually chose.
			if (!getStoredTheme()) {
				setModeState(e.matches ? 'dark' : 'light');
			}
		};

		// Add event listener for theme changes
		if (mediaQuery.addEventListener) {
			mediaQuery.addEventListener('change', handleSystemThemeChange);
		} else {
			// Fallback for older browsers
			mediaQuery.addListener(handleSystemThemeChange);
		}
		// if (getPlatform() === PlatformsEnum.IOS || getPlatform() === PlatformsEnum.ANDROID) {
		// 	StatusBar.setStyle({ style: Style.Dark });

		// 	try {
		// 		// Блокируем поворот экрана в портретном режиме
		// 		ScreenOrientation.lock({ orientation: 'portrait' });
		// 	} catch (error) {
		// 		console.error('Failed to lock screen orientation:', error);
		// 	}
		// }

		// Cleanup
		return () => {
			if (mediaQuery.removeEventListener) {
				mediaQuery.removeEventListener('change', handleSystemThemeChange);
			} else {
				// Fallback for older browsers
				mediaQuery.removeListener(handleSystemThemeChange);
			}
		};
	}, []);

	const toggleTheme = () => {
		setModeState((prevMode) => {
			const newMode = prevMode === 'light' ? 'dark' : 'light';
			saveTheme(newMode);

			return newMode;
		});
	};

	const setMode = (newMode: PaletteMode) => {
		setModeState(newMode);
		saveTheme(newMode);
	};

	const [skin, setSkinState] = useState<ThemeSkin>(getStoredSkin);

	const setSkin = (newSkin: ThemeSkin) => {
		setSkinState(newSkin);
		saveSkin(newSkin);
	};

	return <ThemeContext.Provider value={{ mode, toggleTheme, setMode, skin, setSkin }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
	const context = useContext(ThemeContext);

	if (!context) {
		throw new Error('useTheme must be used within a ThemeProvider');
	}

	return context;
};

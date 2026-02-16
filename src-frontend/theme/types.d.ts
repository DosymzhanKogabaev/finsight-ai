import '@mui/material/styles';

declare module '@mui/material/styles' {
	interface TypographyVariants {
		body4: React.CSSProperties;
	}

	interface TypographyVariantsOptions {
		body4?: React.CSSProperties;
	}
}

declare module '@mui/material/Typography' {
	interface TypographyPropsVariantOverrides {
		body4: true;
	}
}

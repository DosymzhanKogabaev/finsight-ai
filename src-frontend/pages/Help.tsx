import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SupportAgentOutlinedIcon from '@mui/icons-material/SupportAgentOutlined';
import { Accordion, AccordionDetails, AccordionSummary, Box, IconButton, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MenuRow } from '../components/common/MenuRow';
import { useBackNavigate } from '../hooks/useBackNavigate';
import { MainRoutes } from '../routes/routes/main';

const FAQ_KEYS = [
	{ question: 'help.faq1Question', answer: 'help.faq1Answer' },
	{ question: 'help.faq2Question', answer: 'help.faq2Answer' },
	{ question: 'help.faq3Question', answer: 'help.faq3Answer' },
	{ question: 'help.faq4Question', answer: 'help.faq4Answer' },
];

export const Help = () => {
	const { t } = useTranslation();
	const theme = useTheme();
	const handleBack = useBackNavigate(MainRoutes.ACCOUNT);

	return (
		<Box sx={{ pb: 2 }}>
			<Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 2 }}>
				<IconButton onClick={handleBack} size="small">
					<ChevronLeftIcon />
				</IconButton>
				<Typography variant="h1">{t('help.title')}</Typography>
			</Box>

			<Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 0.5, mb: 1, display: 'block' }}>
				{t('help.faqTitle')}
			</Typography>

			<Box sx={{ mb: 3 }}>
				{FAQ_KEYS.map(({ question, answer }) => (
					<Accordion key={question} elevation={2} disableGutters sx={{ '&:before': { display: 'none' } }}>
						<AccordionSummary expandIcon={<ExpandMoreIcon />}>
							<Typography variant="body1" sx={{ fontWeight: 600 }}>
								{t(question)}
							</Typography>
						</AccordionSummary>
						<AccordionDetails>
							<Typography variant="body2" color="text.secondary">
								{t(answer)}
							</Typography>
						</AccordionDetails>
					</Accordion>
				))}
			</Box>

			<MenuRow icon={<SupportAgentOutlinedIcon />} iconColor={theme.palette.primary.main} onClick={() => {}} comingSoon>
				<Typography variant="body1" sx={{ fontWeight: 600 }}>
					{t('help.contactSupport')}
				</Typography>
			</MenuRow>

			<Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 4 }}>
				FinSight AI
			</Typography>
		</Box>
	);
};

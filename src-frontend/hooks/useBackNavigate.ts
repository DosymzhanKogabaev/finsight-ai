import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Back-button handler that falls back to a fixed route when there's no
 * in-app history to go back to. Plain `navigate(-1)` is a silent no-op when
 * the page was reached directly (typed URL, refresh, new tab) rather than
 * via in-app navigation — react-router gives the very first history entry
 * of a session the key "default", which is what we use to detect that case.
 */
export const useBackNavigate = (fallback: string) => {
	const navigate = useNavigate();
	const location = useLocation();

	return () => {
		if (location.key === 'default') {
			navigate(fallback);
		} else {
			navigate(-1);
		}
	};
};

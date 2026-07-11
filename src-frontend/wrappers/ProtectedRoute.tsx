import { ReactNode, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { getMe } from '../redux/slices/user/asyncReducers';
import { selectCurrentUser, selectGetMeInfo, selectIsAuthenticated } from '../redux/slices/user/userSlice';
import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { AuthRoutes } from '../routes/routes';
import { FetchState } from '../redux/types';

interface ProtectedRouteProps {
	children: ReactNode;
}

/**
 * Protected route wrapper that redirects to sign-in if user is not authenticated
 */
export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
	const dispatch = useAppDispatch();
	const isAuthenticated = useAppSelector(selectIsAuthenticated);
	const currentUser = useAppSelector(selectCurrentUser);
	const getMeInfo = useAppSelector(selectGetMeInfo);

	useEffect(() => {
		if (!isAuthenticated) {
			console.log('User not authenticated, redirecting to sign in');
			return;
		}

		// Login/register only store tokens, not the user object — currentUser stays
		// null until something fetches it. Do that centrally here (once) instead of
		// relying on individual pages to remember to dispatch getMe() themselves.
		if (!currentUser && getMeInfo.status === FetchState.IDLE) {
			dispatch(getMe());
		}
	}, [isAuthenticated, currentUser, getMeInfo.status, dispatch]);

	if (!isAuthenticated) {
		return <Navigate to={AuthRoutes.SIGN_IN} replace />;
	}

	return <>{children}</>;
};

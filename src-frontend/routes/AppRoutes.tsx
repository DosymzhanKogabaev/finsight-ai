import { Route, Routes } from 'react-router-dom';
import {
	Account,
	Analytics,
	ArticleReader,
	Categories,
	Dashboard,
	Goals,
	Help,
	Home,
	KnowledgeBase,
	Profile,
	Settings,
	SignIn,
	SignUp,
	Subscription,
	Transactions,
} from '../pages';
import { GuestRoute, ProtectedRoute } from '../wrappers';
import { AuthRoutes, MainRoutes } from './routes';

export const AppRoutes = () => {
	return (
		<Routes>
			<Route path={MainRoutes.HOME} element={<Home />} />
			<Route
				path={MainRoutes.DASHBOARD}
				element={
					<ProtectedRoute>
						<Dashboard />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.TRANSACTIONS}
				element={
					<ProtectedRoute>
						<Transactions />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.GOALS}
				element={
					<ProtectedRoute>
						<Goals />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.ANALYTICS}
				element={
					<ProtectedRoute>
						<Analytics />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.CATEGORIES}
				element={
					<ProtectedRoute>
						<Categories />
					</ProtectedRoute>
				}
			/>
			<Route
				path={AuthRoutes.SIGN_IN}
				element={
					<GuestRoute>
						<SignIn />
					</GuestRoute>
				}
			/>
			<Route
				path={AuthRoutes.SIGN_UP}
				element={
					<GuestRoute>
						<SignUp />
					</GuestRoute>
				}
			/>
			<Route
				path={MainRoutes.PROFILE}
				element={
					<ProtectedRoute>
						<Profile />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.ACCOUNT}
				element={
					<ProtectedRoute>
						<Account />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.SETTINGS}
				element={
					<ProtectedRoute>
						<Settings />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.UPGRADE}
				element={
					<ProtectedRoute>
						<Subscription />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.HELP}
				element={
					<ProtectedRoute>
						<Help />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.KNOWLEDGE_BASE}
				element={
					<ProtectedRoute>
						<KnowledgeBase />
					</ProtectedRoute>
				}
			/>
			<Route
				path={MainRoutes.ARTICLE}
				element={
					<ProtectedRoute>
						<ArticleReader />
					</ProtectedRoute>
				}
			/>
		</Routes>
	);
};

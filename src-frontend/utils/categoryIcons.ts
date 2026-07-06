/**
 * Category Icons using Material-UI Icons
 * Store the icon name as a string in the database (e.g., "RestaurantOutlined")
 * This component dynamically renders the corresponding MUI icon
 */

import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import AttachMoneyOutlinedIcon from '@mui/icons-material/AttachMoneyOutlined';
import BookOutlinedIcon from '@mui/icons-material/BookOutlined';
import BusinessCenterOutlinedIcon from '@mui/icons-material/BusinessCenterOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import CheckroomOutlinedIcon from '@mui/icons-material/CheckroomOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import CoffeeOutlinedIcon from '@mui/icons-material/CoffeeOutlined';
import ComputerOutlinedIcon from '@mui/icons-material/ComputerOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import DirectionsBusOutlinedIcon from '@mui/icons-material/DirectionsBusOutlined';
import DirectionsCarOutlinedIcon from '@mui/icons-material/DirectionsCarOutlined';
import DirectionsTransitOutlinedIcon from '@mui/icons-material/DirectionsTransitOutlined';
import FavoriteBorderOutlinedIcon from '@mui/icons-material/FavoriteBorderOutlined';
import FitnessCenterOutlinedIcon from '@mui/icons-material/FitnessCenterOutlined';
import FlightOutlinedIcon from '@mui/icons-material/FlightOutlined';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import LocalGasStationOutlinedIcon from '@mui/icons-material/LocalGasStationOutlined';
import LocalHospitalOutlinedIcon from '@mui/icons-material/LocalHospitalOutlined';
import LocalMoviesOutlinedIcon from '@mui/icons-material/LocalMoviesOutlined';
import LocalPharmacyOutlinedIcon from '@mui/icons-material/LocalPharmacyOutlined';
import MoreHorizOutlinedIcon from '@mui/icons-material/MoreHorizOutlined';
import MusicNoteOutlinedIcon from '@mui/icons-material/MusicNoteOutlined';
import PetsOutlinedIcon from '@mui/icons-material/PetsOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import ReceiptOutlinedIcon from '@mui/icons-material/ReceiptOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import SecurityOutlinedIcon from '@mui/icons-material/SecurityOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import SmartphoneOutlinedIcon from '@mui/icons-material/SmartphoneOutlined';
import SportsEsportsOutlinedIcon from '@mui/icons-material/SportsEsportsOutlined';
import SportsSoccerOutlinedIcon from '@mui/icons-material/SportsSoccerOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import WaterDropOutlinedIcon from '@mui/icons-material/WaterDropOutlined';
import WifiOutlinedIcon from '@mui/icons-material/WifiOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import SavingsOutlinedIcon from '@mui/icons-material/SavingsOutlined';
import DiamondOutlinedIcon from '@mui/icons-material/DiamondOutlined';
import SpaOutlinedIcon from '@mui/icons-material/SpaOutlined';
import LocalBarOutlinedIcon from '@mui/icons-material/LocalBarOutlined';
import { SvgIconComponent } from '@mui/icons-material';

/**
 * Map of icon names to MUI icon components
 * Store the key as a string in the database, render the component in frontend
 */
export const CATEGORY_ICON_MAP: Record<string, SvgIconComponent> = {
	// Income icons
	work: WorkOutlineOutlinedIcon,
	money: AttachMoneyOutlinedIcon,
	trending_up: TrendingUpOutlinedIcon,
	business: BusinessCenterOutlinedIcon,
	code: CodeOutlinedIcon,
	gift: CardGiftcardOutlinedIcon,
	wallet: AccountBalanceWalletOutlinedIcon,

	// Food & Dining
	restaurant: RestaurantOutlinedIcon,
	coffee: CoffeeOutlinedIcon,
	shopping_cart: ShoppingCartOutlinedIcon,

	// Transportation
	car: DirectionsCarOutlinedIcon,
	bus: DirectionsBusOutlinedIcon,
	train: DirectionsTransitOutlinedIcon,
	flight: FlightOutlinedIcon,
	gas: LocalGasStationOutlinedIcon,

	// Shopping
	shopping: ShoppingBagOutlinedIcon,
	clothing: CheckroomOutlinedIcon,
	phone: SmartphoneOutlinedIcon,
	computer: ComputerOutlinedIcon,
	book: BookOutlinedIcon,

	// Bills & Utilities
	receipt: ReceiptOutlinedIcon,
	home: HomeOutlinedIcon,
	wifi: WifiOutlinedIcon,
	phone_bill: PhoneOutlinedIcon,
	water: WaterDropOutlinedIcon,

	// Entertainment
	movie: LocalMoviesOutlinedIcon,
	music: MusicNoteOutlinedIcon,
	gaming: SportsEsportsOutlinedIcon,
	sports: SportsSoccerOutlinedIcon,

	// Health & Fitness
	hospital: LocalHospitalOutlinedIcon,
	pharmacy: LocalPharmacyOutlinedIcon,
	fitness: FitnessCenterOutlinedIcon,

	// Other
	school: SchoolOutlinedIcon,
	security: SecurityOutlinedIcon,
	pets: PetsOutlinedIcon,
	favorite: FavoriteBorderOutlinedIcon,
	credit_card: CreditCardOutlinedIcon,
	savings: SavingsOutlinedIcon,
	diamond: DiamondOutlinedIcon,
	spa: SpaOutlinedIcon,
	bar: LocalBarOutlinedIcon,
	more: MoreHorizOutlinedIcon,
};

export type CategoryIconName = keyof typeof CATEGORY_ICON_MAP;

/**
 * Get MUI icon component by name
 * Returns the icon component or a fallback
 */
export const getCategoryIconComponent = (
	iconName: string | null,
	type: 'income' | 'expense' | 'goal_contribution'
): SvgIconComponent => {
	if (iconName && iconName in CATEGORY_ICON_MAP) {
		return CATEGORY_ICON_MAP[iconName];
	}

	// Fallback icons based on type
	return type === 'income' ? AttachMoneyOutlinedIcon : CreditCardOutlinedIcon;
};

/**
 * Get all available icons for selection UI
 */
export const getAllCategoryIcons = (): Array<{ name: CategoryIconName; component: SvgIconComponent; label: string }> => {
	return Object.entries(CATEGORY_ICON_MAP).map(([name, component]) => ({
		name: name as CategoryIconName,
		component,
		label: name
			.split('_')
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(' '),
	}));
};

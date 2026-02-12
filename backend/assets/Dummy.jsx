import { FiGift, FiHome, FiMail, FiPercent, FiShoppingBag, FiShoppingCart, FiTruck , FiPackage,} from "react-icons/fi";
import { FaBuilding } from "react-icons/fa";
import { FaBoxOpen, FaSeedling, FaTree } from "react-icons/fa";
import { MdLocalFireDepartment } from "react-icons/md";
import { GiFarmTractor } from "react-icons/gi";
import { PiPottedPlantLight } from "react-icons/pi";
import { bannerStyles } from './dummyStyles'



// BANNER HOME
export const features = [
    { icon: <FiTruck className={bannerStyles.featureIcon} />, text: 'Fast Delivery' },
    { icon: <FiPercent className={bannerStyles.featureIcon} />, text: 'Best Prices' },
    { icon: <FiShoppingCart className={bannerStyles.featureIcon} />, text: 'Easy Returns' },
    { icon: <FiGift className={bannerStyles.featureIcon} />, text: 'Daily Deals' },
];


// NAVBAR
export const navItems = [
    { name: 'Home', path: '/', icon: <FiHome className="text-xl" /> },
    { name: 'Items', path: '/items', icon: <FiShoppingBag className="text-xl" /> },
    { name: 'Contact', path: '/contact', icon: <FiMail className="text-xl" /> },
    { name: 'About', path: '/about', icon: <FaBuilding className="text-xl" /> },
     { name: 'My Orders', path: '/myorders', icon: <FiPackage className="text-xl" /> },
];







// CATEGORY NAVBAR DATA 
export const categoryNavItems = [
    { 
        name: 'New', 
        path: '/new', 
        hasDropdown: true,
        icon: <FaBoxOpen className="w-5 h-5" />
    },
    { 
        name: 'Offers', 
        path: '/offers', 
        hasDropdown: true,
        icon: <MdLocalFireDepartment className="w-6 h-6" />
    },
    { 
        name: 'Seeds', 
        path: '/seeds', 
        hasDropdown: true,
        icon: <FaSeedling className="w-5 h-5" />
    },
    { 
        name: 'Plants', 
        path: '/plants', 
        hasDropdown: true,
        icon: <FaTree className="w-5 h-5" />
    },
    { 
        name: 'Equipment', 
        path: '/equipment', 
        hasDropdown: true,
        icon: <GiFarmTractor className="w-6 h-6" />
    },
    { 
        name: 'Organic', 
        path: '/organic', 
        hasDropdown: true,
        icon: <PiPottedPlantLight className="w-6 h-6" />
    },
    { 
        name: 'Mega Menu', 
        path: '#', 
        hasDropdown: true 
    }
];

export const categoryDropdownData = {
    'New': [
        { name: 'Fresh Vegetables', path: '/products/fresh-vegetables' },
        { name: 'Herbs & Seasonings', path: '/products/herbs-seasonings' },
        { name: 'Cuts & Sprouts', path: '/products/cuts-sprouts' },
        { name: 'Exotic Fruits & Veggies', path: '/products/exotic-fruits' },
        { name: 'Packaged Produce', path: '/products/packaged-produce' }
    ],
    'Offers': [
        { name: 'Summer Specials', path: '/products/summer-specials' },
        { name: 'Winter Harvest', path: '/products/winter-harvest' },
        { name: 'Spring Fresh', path: '/products/spring-fresh' },
        { name: 'Autumn Deals', path: '/products/autumn-deals' },
        { name: 'Limited Time Offers', path: '/products/limited-offers' }
    ],
    'Seeds': [
        { name: 'Organic Seeds', path: '/products/organic-seeds' },
        { name: 'Whole Grains', path: '/products/whole-grains' },
        { name: 'Cereal Grains', path: '/products/cereal-grains' },
        { name: 'Legume Seeds', path: '/products/legume-seeds' },
        { name: 'Specialty Grains', path: '/products/specialty-grains' }
    ],
    'Plants': [
        { name: 'Fruit Trees', path: '/products/fruit-trees' },
        { name: 'Ornamental Plants', path: '/products/ornamental-plants' },
        { name: 'Indoor Plants', path: '/products/indoor-plants' },
        { name: 'Seedlings', path: '/products/seedlings' },
        { name: 'Garden Plants', path: '/products/garden-plants' }
    ],
    'Equipment': [
        { name: 'Gardening Tools', path: '/products/gardening-tools' },
        { name: 'Farm Equipment', path: '/products/farm-equipment' },
        { name: 'Irrigation Systems', path: '/products/irrigation-systems' },
        { name: 'Protective Gear', path: '/products/protective-gear' },
        { name: 'Maintenance Tools', path: '/products/maintenance-tools' }
    ],
    'Organic': [
        { name: 'Organic Fertilizers', path: '/products/organic-fertilizers' },
        { name: 'Natural Pesticides', path: '/products/natural-pesticides' },
        { name: 'Soil Amendments', path: '/products/soil-amendments' },
        { name: 'Compost Supplies', path: '/products/compost-supplies' },
        { name: 'Organic Feed', path: '/products/organic-feed' }
    ],
    'Mega Menu': [
        { name: 'All Categories', path: '/categories' },
        { name: 'Featured Products', path: '/featured' },
        { name: 'Best Sellers', path: '/best-sellers' },
        { name: 'Special Discounts', path: '/discounts' },
        { name: 'Seasonal Products', path: '/seasonal' }
    ]
};

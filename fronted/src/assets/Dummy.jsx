// import { FiGift, FiHome, FiMail, FiPercent, FiShoppingBag, FiShoppingCart, FiTruck , FiPackage,} from "react-icons/fi";
// import { FaBuilding } from "react-icons/fa";
// import { FaBoxOpen, FaSeedling, FaTree } from "react-icons/fa";
// import { MdLocalFireDepartment } from "react-icons/md";
// import { GiFarmTractor } from "react-icons/gi";
// import { PiPottedPlantLight } from "react-icons/pi";
// import { bannerStyles } from './dummyStyles'



// // BANNER HOME
// export const features = [
//     { icon: <FiTruck className={bannerStyles.featureIcon} />, text: 'Fast Delivery' },
//     { icon: <FiPercent className={bannerStyles.featureIcon} />, text: 'Best Prices' },
//     { icon: <FiShoppingCart className={bannerStyles.featureIcon} />, text: 'Easy Returns' },
//     { icon: <FiGift className={bannerStyles.featureIcon} />, text: 'Daily Deals' },
// ];


// // NAVBAR
// export const navItems = [
//     { name: 'Home', path: '/', icon: <FiHome className="text-xl" /> },
//     { name: 'Items', path: '/items', icon: <FiShoppingBag className="text-xl" /> },
//     { name: 'Contact', path: '/contact', icon: <FiMail className="text-xl" /> },
//     { name: 'About', path: '/about', icon: <FaBuilding className="text-xl" /> },
//      { name: 'My Orders', path: '/myorders', icon: <FiPackage className="text-xl" /> },
// ];







// // CATEGORY NAVBAR DATA 
// export const categoryNavItems = [
//     { 
//         name: 'New', 
//         path: '/new', 
//         hasDropdown: true,
//         icon: <FaBoxOpen className="w-5 h-5" />
//     },
//     { 
//         name: 'Offers', 
//         path: '/offers', 
//         hasDropdown: true,
//         icon: <MdLocalFireDepartment className="w-6 h-6" />
//     },
//     { 
//         name: 'Seeds', 
//         path: '/seeds', 
//         hasDropdown: true,
//         icon: <FaSeedling className="w-5 h-5" />
//     },
//     { 
//         name: 'Plants', 
//         path: '/plants', 
//         hasDropdown: true,
//         icon: <FaTree className="w-5 h-5" />
//     },
//     { 
//         name: 'Equipment', 
//         path: '/equipment', 
//         hasDropdown: true,
//         icon: <GiFarmTractor className="w-6 h-6" />
//     },
//     { 
//         name: 'Organic', 
//         path: '/organic', 
//         hasDropdown: true,
//         icon: <PiPottedPlantLight className="w-6 h-6" />
//     }
// ];

// export const categoryDropdownData = {
//     'New': [
//         { name: 'Fresh Vegetables', path: '/products/fresh-vegetables' },
//         { name: 'Herbs & Seasonings', path: '/products/herbs-seasonings' },
//         { name: 'Cuts & Sprouts', path: '/products/cuts-sprouts' },
//         { name: 'Exotic Fruits & Veggies', path: '/products/exotic-fruits' },
//         { name: 'Packaged Produce', path: '/products/packaged-produce' }
//     ],
//     'Offers': [
//         { name: 'Summer Specials', path: '/products/summer-specials' },
//         { name: 'Winter Harvest', path: '/products/winter-harvest' },
//         { name: 'Spring Fresh', path: '/products/spring-fresh' },
//         { name: 'Autumn Deals', path: '/products/autumn-deals' },
//         { name: 'Limited Time Offers', path: '/products/limited-offers' }
//     ],
//     'Seeds': [
//         { name: 'Organic Seeds', path: '/products/organic-seeds' },
//         { name: 'Whole Grains', path: '/products/whole-grains' },
//         { name: 'Cereal Grains', path: '/products/cereal-grains' },
//         { name: 'Legume Seeds', path: '/products/legume-seeds' },
//         { name: 'Specialty Grains', path: '/products/specialty-grains' }
//     ],
//     'Plants': [
//         { name: 'Fruit Trees', path: '/products/fruit-trees' },
//         { name: 'Ornamental Plants', path: '/products/ornamental-plants' },
//         { name: 'Indoor Plants', path: '/products/indoor-plants' },
//         { name: 'Seedlings', path: '/products/seedlings' },
//         { name: 'Garden Plants', path: '/products/garden-plants' }
//     ],
//     'Equipment': [
//         { name: 'Gardening Tools', path: '/products/gardening-tools' },
//         { name: 'Farm Equipment', path: '/products/farm-equipment' },
//         { name: 'Irrigation Systems', path: '/products/irrigation-systems' },
//         { name: 'Protective Gear', path: '/products/protective-gear' },
//         { name: 'Maintenance Tools', path: '/products/maintenance-tools' }
//     ],
//     'Organic': [
//         { name: 'Organic Fertilizers', path: '/products/organic-fertilizers' },
//         { name: 'Natural Pesticides', path: '/products/natural-pesticides' },
//         { name: 'Soil Amendments', path: '/products/soil-amendments' },
//         { name: 'Compost Supplies', path: '/products/compost-supplies' },
//         { name: 'Organic Feed', path: '/products/organic-feed' }
//     ]
// };



import { FiGift, FiHome, FiMail, FiPercent, FiShoppingBag, FiShoppingCart, FiTruck, FiPackage } from "react-icons/fi";
import { FaBuilding } from "react-icons/fa";
import { FaBoxOpen, FaSeedling, FaTree } from "react-icons/fa";
import { MdLocalFireDepartment } from "react-icons/md";
import { GiFarmTractor, GiWaterDrop, GiToolbox } from "react-icons/gi";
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

// CATEGORY NAVBAR DATA - Updated with actual categories from database
export const categoryNavItems = [
    { 
        name: 'Equipment', 
        path: '/items?category=Equipment', 
        hasDropdown: true,
        icon: <GiFarmTractor className="w-6 h-6" />
    },
    { 
        name: 'Irrigation', 
        path: '/items?category=Irrigation', 
        hasDropdown: true,
        icon: <GiWaterDrop className="w-6 h-6" />
    },
    { 
        name: 'Tools', 
        path: '/items?category=Tools', 
        hasDropdown: true,
        icon: <GiToolbox className="w-6 h-6" />
    },
    { 
        name: 'Plants', 
        path: '/items?category=Plants', 
        hasDropdown: true,
        icon: <FaTree className="w-5 h-5" />
    },
    { 
        name: 'Fruits', 
        path: '/items?category=Fruits', 
        hasDropdown: true,
        icon: <FaSeedling className="w-5 h-5" />
    },
    { 
        name: 'Vegetables', 
        path: '/items?category=Vegetables', 
        hasDropdown: true,
        icon: <PiPottedPlantLight className="w-6 h-6" />
    }
];

// Updated category dropdown data based on your actual products
export const categoryDropdownData = {
    'Equipment': [
        { name: 'All Equipment', path: '/items?category=Equipment' },
        { name: 'Power Tiller', path: '/items?category=Equipment&search=Power+Tiller' },
        { name: 'Disc Harrow', path: '/items?category=Equipment&search=Disc+Harrow' },
        { name: 'Rotavator', path: '/items?category=Equipment&search=Rotavator' },
        { name: 'Sprayers', path: '/items?category=Equipment&search=Sprayer' }
    ],
    'Irrigation': [
        { name: 'All Irrigation', path: '/items?category=Irrigation' },
        { name: 'Drip Irrigation', path: '/items?category=Irrigation&search=Drip' },
        { name: 'Sprinklers', path: '/items?category=Irrigation&search=Sprinkler' },
        { name: 'Water Pumps', path: '/items?category=Irrigation&search=Water+Pump' },
        { name: 'Garden Hose', path: '/items?category=Irrigation&search=Garden+Hose' }
    ],
    'Tools': [
        { name: 'All Tools', path: '/items?category=Tools' },
        { name: 'Hand Tools', path: '/items?category=Tools&search=Hand' },
        { name: 'Protective Gear', path: '/items?category=Tools&search=Protective' },
        { name: 'Sprayers', path: '/items?category=Tools&search=Sprayer' },
        { name: 'Pruning Tools', path: '/items?category=Tools&search=Pruning' }
    ],
    'Plants': [
        { name: 'All Plants', path: '/items?category=Plants' },
        { name: 'Seedlings', path: '/items?category=Plants&search=Seedling' },
        { name: 'Fruit Trees', path: '/items?category=Plants&search=Seedling' },
        { name: 'Medicinal Plants', path: '/items?category=Plants&search=Medicinal' },
        { name: 'Mushrooms', path: '/items?category=Plants&search=Mushroom' }
    ],
    'Fruits': [
        { name: 'All Fruits', path: '/items?category=Fruits' },
        { name: 'Apples', path: '/items?category=Fruits&search=Apple' },
        { name: 'Dragon Fruit', path: '/items?category=Fruits&search=Dragon+Fruit' },
        { name: 'Strawberries', path: '/items?category=Fruits&search=Strawberry' },
        { name: 'Kiwi', path: '/items?category=Fruits&search=Kiwi' }
    ],
    'Vegetables': [
        { name: 'All Vegetables', path: '/items?category=Vegetables' },
        { name: 'Tomato', path: '/items?category=Vegetables&search=Tomato' },
        { name: 'Potato', path: '/items?category=Vegetables&search=Potato' },
        { name: 'Onion', path: '/items?category=Vegetables&search=Onion' },
        { name: 'Cabbage', path: '/items?category=Vegetables&search=Cabbage' }
    ]
};

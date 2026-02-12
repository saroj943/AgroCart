import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiChevronDown } from 'react-icons/fi';
import { CiGrid42 } from "react-icons/ci";
import { categoryNavItems, categoryDropdownData } from '../assets/Dummy';
import { categories } from '../assets/dummyData.jsx';
import { FaList } from 'react-icons/fa';

const CategoryNavbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState(location.pathname);
    const [dropdownOpen, setDropdownOpen] = useState(null);
    const [activeCategory, setActiveCategory] = useState('ALL');

    const handleNavItemClick = (item) => {
        setActiveTab(item.path);
    };

    // Function to handle category selection from dropdown
    const handleCategorySelect = (mainCategory, dropdownItem) => {
        // Navigate to items page with category filter
        navigate(dropdownItem.path);
        setDropdownOpen(null);
        setActiveCategory(dropdownItem.name);
    };

    // Function to handle browse all categories selection
    const handleBrowseCategorySelect = (categoryValue) => {
        if (categoryValue === 'ALL') {
            navigate('/items');
        } else {
            navigate(`/items?category=${encodeURIComponent(categoryValue)}`);
        }
        setDropdownOpen(null);
        setActiveCategory(categoryValue);
    };

    // Function to handle main category click (without subcategory)
    const handleMainCategoryClick = (categoryName) => {
        navigate(`/items?category=${encodeURIComponent(categoryName)}`);
        setDropdownOpen(null);
        setActiveCategory(categoryName);
    };

    const sidebarCategories = [
        {
            name: "All Items",
            icon: <FaList className='text-sm' />,
            value: "ALL"
        },
        ...categories.filter(cat => cat.value !== 'ALL') // Remove duplicate "All Items"
    ];

    return (
        <>
            {/* Category Navigation Bar */}
            <div className="w-full bg-gradient-to-r from-black/80 via-slate-900/80 to-black/80 backdrop-blur-lg h-20 relative z-40">
                {/* Gradient Border */}
                <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
                
                {/* Floating Particles */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute w-24 h-24 bg-emerald-500/5 rounded-full -top-12 left-1/4 animate-float" />
                    <div className="absolute w-32 h-32 bg-green-500/5 rounded-full -bottom-16 left-2/3 animate-float-slow" />
                    <div className="absolute w-16 h-16 bg-teal-500/5 rounded-full -top-8 left-3/4 animate-float-slower" />
                </div>

                <div className=" mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        {/* Navigation Menu - Browse All Categories included */}
                        <nav className="flex items-center space-x-1">
                            {/* Browse All Categories - Now works like other nav items */}
                            <div className="relative">
                                <button 
                                    onMouseEnter={() => setDropdownOpen('browse')}
                                    onMouseLeave={() => setDropdownOpen(null)}
                                    className="relative font-medium flex flex-col items-center py-2 transition-all duration-300 group px-4"
                                >
                                    <div className="flex items-center">
                                        <CiGrid42 className={`mr-2 transition-transform ${
                                            dropdownOpen === 'browse' ? 'scale-125 text-green-300' : 'text-slate-300 group-hover:scale-110 group-hover:text-green-200'
                                        }`} />
                                        <span className={dropdownOpen === 'browse' ? 'text-green-300' : 'text-slate-300 hover:text-green-200'}>
                                            Browse All Categories
                                        </span>
                                        <FiChevronDown className={`ml-1 w-3 h-3 transition-transform ${
                                            dropdownOpen === 'browse' ? 'rotate-180' : ''
                                        } ${dropdownOpen === 'browse' ? 'text-green-300' : 'text-slate-300 group-hover:text-green-200'}`} />
                                    </div>
                                    {/* Animated bottom indicator - Short like other nav items */}
                                    <div className={`absolute -bottom-1 h-0.5 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-300 ${
                                        dropdownOpen === 'browse' 
                                            ? 'w-full opacity-100' 
                                            : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                                    }`} />
                                </button>

                                {/* Browse All Categories Dropdown */}
                                {dropdownOpen === 'browse' && (
                                    <div 
                                        className="absolute top-full left-0 mt-2 w-80 bg-white shadow-2xl rounded-lg py-2 z-50 border border-gray-200 max-h-96 overflow-y-auto"
                                        onMouseEnter={() => setDropdownOpen('browse')}
                                        onMouseLeave={() => setDropdownOpen(null)}
                                    >
                                        <div className="py-2">
                                            {sidebarCategories.map((category) => (
                                                <button
                                                    key={category.name}
                                                    onClick={() => handleBrowseCategorySelect(category.value || category.name)}
                                                    className={`w-full flex items-center px-4 py-3 text-left transition-colors duration-200 ${
                                                        activeCategory === (category.value || category.name)
                                                            ? 'bg-green-50 text-green-600 font-medium'
                                                            : 'text-gray-700 hover:bg-green-50 hover:text-green-600'
                                                    }`}
                                                >
                                                    <div className={`w-6 h-6 flex items-center justify-center mr-3 ${
                                                        activeCategory === (category.value || category.name)
                                                            ? 'text-green-600'
                                                            : 'text-gray-500 group-hover:text-green-600'
                                                    }`}>
                                                        {category.icon}
                                                    </div>
                                                    <span className="capitalize">{category.name}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Other Navigation Items */}
                            {categoryNavItems.map((item) => (
                                <div key={item.name} className="relative">
                                    {item.hasDropdown ? (
                                        <>
                                            <button 
                                                onMouseEnter={() => setDropdownOpen(item.name)}
                                                onMouseLeave={() => setDropdownOpen(null)}
                                                onClick={() => handleMainCategoryClick(item.name)}
                                                className="relative font-medium flex flex-col items-center py-2 transition-all duration-300 group px-4"
                                            >
                                                <div className="flex items-center">
                                                    {item.icon && (
                                                        <span className={`mr-2 transition-transform ${
                                                            dropdownOpen === item.name ? 'scale-125 text-green-300' : 'text-slate-300 group-hover:scale-110 group-hover:text-green-200'
                                                        }`}>
                                                            {item.icon}
                                                        </span>
                                                    )}
                                                    <span className={dropdownOpen === item.name ? 'text-green-300' : 'text-slate-300 hover:text-green-200'}>
                                                        {item.name}
                                                    </span>
                                                    <FiChevronDown className={`ml-1 w-3 h-3 transition-transform ${
                                                        dropdownOpen === item.name ? 'rotate-180' : ''
                                                    } ${dropdownOpen === item.name ? 'text-green-300' : 'text-slate-300 group-hover:text-green-200'}`} />
                                                </div>
                                                {/* Animated bottom indicator - Short like other nav items */}
                                                <div className={`absolute -bottom-1 h-0.5 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-300 ${
                                                    dropdownOpen === item.name 
                                                        ? 'w-full opacity-100' 
                                                        : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                                                }`} />
                                            </button>

                                            {/* Dropdown Menu */}
                                            {dropdownOpen === item.name && (
                                                <div 
                                                    className="absolute top-full left-0 mt-2 w-64 bg-white shadow-2xl rounded-lg py-4 z-50 border border-gray-200"
                                                    onMouseEnter={() => setDropdownOpen(item.name)}
                                                    onMouseLeave={() => setDropdownOpen(null)}
                                                >
                                                    <div className="px-4 py-2 border-b border-gray-100">
                                                        <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
                                                    </div>
                                                    <div className="py-2">
                                                        {categoryDropdownData[item.name]?.map((dropdownItem, index) => (
                                                            <button
                                                                key={index}
                                                                onClick={() => handleCategorySelect(item.name, dropdownItem)}
                                                                className="block w-full text-left px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 transition-colors duration-200 capitalize text-base"
                                                            >
                                                                {dropdownItem.name}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <Link
                                            to={item.path}
                                            onClick={() => handleNavItemClick(item)}
                                            className="relative font-medium flex flex-col items-center py-2 transition-all duration-300 group px-4"
                                        >
                                            <div className="flex items-center">
                                                {item.icon && (
                                                    <span className={`mr-2 transition-transform ${
                                                        activeTab === item.path ? 'scale-125 text-green-300' : 'text-slate-300 group-hover:scale-110 group-hover:text-green-200'
                                                    }`}>
                                                        {item.icon}
                                                    </span>
                                                )}
                                                <span className={activeTab === item.path ? 'text-green-300' : 'text-slate-300 hover:text-green-200'}>
                                                    {item.name}
                                                </span>
                                            </div>
                                            {/* Animated bottom indicator - Short like other nav items */}
                                            <div className={`absolute -bottom-1 h-0.5 bg-gradient-to-r from-green-400 to-emerald-400 rounded-full transition-all duration-300 ${
                                                activeTab === item.path 
                                                    ? 'w-full opacity-100' 
                                                    : 'w-0 opacity-0 group-hover:w-full group-hover:opacity-100'
                                            }`} />
                                        </Link>
                                    )}
                                </div>
                            ))}
                        </nav>

                        {/* Empty space for balance */}
                        <div className="w-25" />
                    </div>
                </div>

                {/* Custom Animations */}
                <style>{`
                    @keyframes float {
                        0% { transform: translateY(0) rotate(0deg); }
                        50% { transform: translateY(-20px) rotate(10deg); }
                        100% { transform: translateY(0) rotate(0deg); }
                    }
                `}</style>
            </div>

            {/* Mobile Category Menu */}
            <div className="lg:hidden bg-gradient-to-r from-black/80 via-slate-900/80 to-black/80 backdrop-blur-lg py-4 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex overflow-x-auto pb-2 space-x-2 scrollbar-hide">
                        {/* Browse All Categories in mobile */}
                        <button 
                            onClick={() => navigate('/items')}
                            className="flex-shrink-0 px-4 py-2 text-slate-300 hover:text-green-200 transition-colors duration-300 font-medium text-sm capitalize rounded-lg hover:bg-slate-700/50 whitespace-nowrap flex items-center space-x-1"
                        >
                            <CiGrid42 className="w-4 h-4" />
                            <span>Browse All</span>
                        </button>
                        
                        {categoryNavItems.map((category, index) => (
                            <button
                                key={index}
                                onClick={() => navigate(`/items?category=${encodeURIComponent(category.name)}`)}
                                className="flex-shrink-0 px-4 py-2 text-slate-300 hover:text-green-200 transition-colors duration-300 font-medium text-sm capitalize rounded-lg hover:bg-slate-700/50 whitespace-nowrap flex items-center space-x-1"
                            >
                                {category.icon && <span>{category.icon}</span>}
                                <span>{category.name}</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </>
    );
};

export default CategoryNavbar;

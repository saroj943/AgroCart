import React, { useState } from 'react'
import { adminNavbarStyles as styles } from '../assets/adminStyles.js'
import { FiHome, FiMenu, FiPackage, FiPlusCircle, FiShoppingBag, FiX, FiLogOut, FiBarChart2 } from 'react-icons/fi'
import { NavLink } from 'react-router-dom'

const AdminNavbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminEmail');
        window.location.href = '/';
    };

    return (
        <>
            <nav className={styles.nav}>
                <div className={styles.container}>
                    <div className={styles.mainFlex}>
                        {/* LOGO */}
                        <div className={styles.logoContainer}>
                            <div className={styles.logoIconContainer}>
                                <FiPackage className={styles.logoIcon} />
                            </div>
                            <h1 className={styles.logoText}>
                                <span className={styles.logoAccent}>AgroCart</span>Admin
                            </h1>
                        </div>

                        {/* DESKTOP LINKS */}
                        <div className={styles.desktopNavLinks}>
                            <NavLink to='/admin/dashboard' className={styles.navLink}>
                                <FiHome className='mr-2' />Dashboard
                            </NavLink>

                            <NavLink to='/admin/add-item' className={styles.navLink}>
                                <FiPlusCircle className='mr-2' />Add Products
                            </NavLink>

                            <NavLink to='/admin/list-items' className={styles.navLink}>
                                <FiPackage className='mr-2' />List Items
                            </NavLink>

                            <NavLink to='/admin/orders' className={styles.navLink}>
                                <FiShoppingBag className='mr-2' />Orders
                            </NavLink>

                            {/* LOGOUT BUTTON */}
                            <button 
                                onClick={handleLogout}
                                className="flex items-center px-4 py-2 rounded-lg transition-colors text-emerald-200 hover:bg-emerald-700/50 hover:text-white"
                            >
                                <FiLogOut className="mr-2" />Logout
                            </button>
                        </div>

                        {/* MOBILE MENU */}
                        <div className={styles.mobileMenuButton}>
                            <button onClick={toggleMobileMenu} className={styles.menuButton}>
                                {isMobileMenuOpen ? (
                                    <FiX className='h-6 w-6' />
                                ) : (
                                    <FiMenu className='h-6 w-6' />
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* MOBILE LINKS */}
                <div className={`${styles.mobileMenuContainer} ${isMobileMenuOpen ? 'block' : 'hidden'}`}>
                    <div className={styles.mobileMenuInner}>
                        <NavLink to='/admin/dashboard' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                            <FiHome className='mr-3 ml-1' size={20} />Dashboard
                        </NavLink>

                        <NavLink to='/admin/add-item' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                            <FiPlusCircle className='mr-3 ml-1' size={20} />Add Products
                        </NavLink>

                        <NavLink to='/admin/list-items' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                            <FiPackage className='mr-3 ml-1' size={20} />List Items
                        </NavLink>

                        <NavLink to='/admin/orders' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                            <FiShoppingBag className='mr-3 ml-1' size={20} />Orders
                        </NavLink>

                        {/* MOBILE LOGOUT BUTTON */}
                        <button 
                            onClick={() => {
                                handleLogout();
                                closeMobileMenu();
                            }}
                            className="flex items-center px-3 py-3 rounded-lg mx-2 transition-colors text-emerald-200 hover:bg-emerald-700/50 hover:text-white w-full"
                        >
                            <FiLogOut className='mr-3 ml-1' size={20} />Logout
                        </button>
                    </div>
                </div>
            </nav>
        </>
    )
}

export default AdminNavbar
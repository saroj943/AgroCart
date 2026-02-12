import React, { useState } from 'react'
import { adminNavbarStyles as styles } from '../assets/adminStyles.js'
import { FiMenu, FiPackage, FiPlusCircle, FiShoppingBag, FiX, FiLogOut } from 'react-icons/fi'
import { NavLink, useNavigate } from 'react-router-dom'

const AdminNavbar = () => {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const isAuthenticated = localStorage.getItem('adminToken');
    
    const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
    const closeMobileMenu = () => setIsMobileMenuOpen(false);

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminData');
        localStorage.removeItem('isAdmin');
        navigate('/admin/login');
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

                        {/* DESKTOP LINKS - Only show if authenticated */}
                        {isAuthenticated ? (
                            <div className={styles.desktopNavLinks}>
                                <NavLink to='/admin/add-item' className={styles.navLink}>
                                    <FiPlusCircle className='mr-2' />Add Products
                                </NavLink>

                                <NavLink to='/admin/list-items' className={styles.navLink}>
                                    <FiPackage className='mr-2' />List Items
                                </NavLink>

                                <NavLink to='/admin/orders' className={styles.navLink}>
                                    <FiShoppingBag className='mr-2' />Orders
                                </NavLink>

                                <button 
                                    onClick={handleLogout} 
                                    className="flex items-center px-4 py-2 rounded-lg transition-colors text-emerald-200 hover:bg-emerald-700/50 ml-2"
                                >
                                    <FiLogOut className='mr-2' />Logout
                                </button>
                            </div>
                        ) : (
                            <div className={styles.desktopNavLinks}>
                                <NavLink to='/admin/login' className={styles.navLink}>
                                    <FiPackage className='mr-2' />Admin Login
                                </NavLink>
                            </div>
                        )}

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
                        {isAuthenticated ? (
                            <>
                                <NavLink to='/admin/add-item' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                                    <FiPlusCircle className='mr-3 ml-1' size={20} />Add Products
                                </NavLink>

                                <NavLink to='/admin/list-items' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                                    <FiPackage className='mr-3 ml-1' size={20} />List Items
                                </NavLink>

                                <NavLink to='/admin/orders' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                                    <FiShoppingBag className='mr-3 ml-1' size={20} />Orders
                                </NavLink>

                                <button 
                                    onClick={() => {
                                        handleLogout();
                                        closeMobileMenu();
                                    }} 
                                    className="flex items-center px-3 py-3 rounded-lg mx-2 transition-colors text-emerald-200 hover:bg-emerald-700/50 w-full"
                                >
                                    <FiLogOut className='mr-3 ml-1' size={20} />Logout
                                </button>
                            </>
                        ) : (
                            <NavLink to='/admin/login' onClick={closeMobileMenu} className={styles.mobileNavLink}>
                                <FiPackage className='mr-3 ml-1' size={20} />Admin Login
                            </NavLink>
                        )}
                    </div>
                </div>
            </nav>
        </>
    )
}

export default AdminNavbar
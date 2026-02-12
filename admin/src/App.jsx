import React from 'react'
import AdminNavbar from './components/AdminNavbar.jsx'
import { Route, Routes, Navigate } from 'react-router-dom'
import ListItemsPage from './components/ListItemsPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'
import AddItemPage from './components/AddItemPage.jsx'
import LoginPage from './components/LoginPage.jsx'
import SignupPage from './components/Signup.jsx'
import Dashboard from './components/Dashboard.jsx'

// Protected Route Component
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('adminToken')
    
    if (!token) {
        return <Navigate to="/" replace />
    }
    
    return children
}

const App = () => {
    return (
        <>
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                
                {/* Protected Admin Routes */}
                <Route path="/admin/*" element={
                    <ProtectedRoute>
                        <div className='min-h-screen flex flex-col'>
                            <AdminNavbar/>
                            <main className='flex-grow bg-slate-50'>
                                <Routes>
                                    <Route path='dashboard' element={<Dashboard/>} />
                                    <Route path='add-item' element={<AddItemPage/>} />
                                    <Route path='list-items' element={<ListItemsPage/>} />
                                    <Route path='orders' element={<OrdersPage/>} />
                                    {/* DEFAULT ROUTE */}
                                    <Route path='*' element={<Dashboard/>} />
                                </Routes>
                            </main>
                            
                            {/* FOOTER */}
                            <footer className='bg-emerald-800 text-white py-4'>
                                <div className='max-w-6xl mx-auto px-4 text-center text-sm'>
                                    <p>
                                        &copy; {new Date().getFullYear()} AgroCart Admin Panel. All rights reserved.
                                    </p>
                                </div>
                            </footer>
                        </div>
                    </ProtectedRoute>
                } />
                
                {/* Catch all route */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    )
}

export default App
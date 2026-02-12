import React from 'react'
import AdminNavbar from './components/AdminNavbar.jsx'
import { Route, Routes } from 'react-router-dom'
import ListItemsPage from './components/ListItemsPage.jsx'
import OrdersPage from './components/OrdersPage.jsx'
import AddItemPage from './components/AddItemPage.jsx'
import AdminLogin from './components/AdminLogin.jsx'
import AdminSignup from './components/AdminSignup.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'

const App = () => {
  return (
    <>
    <div className='min-h-screen flex flex-col'>
      <AdminNavbar/>

      <main className='flex-grow bg-slate-50'>
        <Routes>
          {/* Public routes */}
          <Route path='/admin/login' element={<AdminLogin />} />
          <Route path='/admin/signup' element={<AdminSignup />} />
          
          {/* Protected routes */}
          <Route path='/admin/add-item' element={
            <ProtectedRoute>
              <AddItemPage/>
            </ProtectedRoute>
          } />
          
          <Route path='/admin/list-items' element={
            <ProtectedRoute>
              <ListItemsPage/>
            </ProtectedRoute>
          } />
          
          <Route path='/admin/orders' element={
            <ProtectedRoute>
              <OrdersPage/>
            </ProtectedRoute>
          } />

          {/* DEFAULT ROUTE - Redirect to login if not authenticated */}
          <Route path='*' element={<AdminLogin />} />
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
    </>
  )
}

export default App
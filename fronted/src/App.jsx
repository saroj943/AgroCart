import React, { useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import { CartProvider } from "./CartContext";
import { WishlistProvider } from "./WishlistContext";
import Contact from "./pages/Contact";
import Items from "./pages/Items";
import Cart from "./pages/Cart";
import About from "./pages/About";
import Login from './components/Login';
import Logout from "./components/Logout";
import Signup from './components/Singup';
import VerifyPaymentPage from "./pages/VerifyPaymentPage";
import Checkout from "./components/Checkout";
import MyOrders from "./components/MyOrders";
import ProductDetail from './pages/productdetail';
import WishlistPage from './pages/WishlistPage'; 

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    Boolean(localStorage.getItem("authToken"))
  );

  useEffect(() => {
    const handler = () => {
      setIsAuthenticated(Boolean(localStorage.getItem("authToken")));
    };
    window.addEventListener("authStateChanged", handler);
    return () => window.removeEventListener("authStateChanged", handler);
  }, []);

  return (
    <CartProvider>
      <WishlistProvider>
        <ScrollToTop />
        <Routes>
          {/* Main Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/items" element={<Items />} />
          <Route path="/about" element={<About />} />
          
          {/* Product Detail Route */}
          <Route path="/product/:productId" element={<ProductDetail />} />

          {/* Wishlist Route - Protected - FIXED: using WishlistPage instead of Wishlist */}
          <Route
            path="/wishlist"
            element={isAuthenticated ? <WishlistPage /> : <Navigate replace to="/login" />}
          />

          {/* Protected Cart Route */}
          <Route
            path="/cart"
            element={isAuthenticated ? <Cart /> : <Navigate replace to="/login" />}
          />

          <Route path='/checkout' element={<Checkout />} />
          <Route path='/myorders/verify' element={<VerifyPaymentPage />} />
          <Route path='/myorders' element={<MyOrders />} />

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/logout" element={<Logout />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate replace to="/" />} />
        </Routes>
      </WishlistProvider>
    </CartProvider>
  );
};

export default App;
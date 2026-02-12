import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ItemsHome from "../components/itemsHome";
import CategoryNavbar from "../components/CategoryNavbar";
import FeaturedCateg from '../components/FeaturedCateg';
import BannerHome from "../components/BannerHome";
import PopularProducts from "../components/PopularProducts";
import DailyBestSells from "../components/DailyBestSells";
import ColsProducts from "../components/ColsProducts";

const Home = () => {
  return (
    <>
      {/* Fixed Navbar - stays at top */}
      <Navbar />

      {/* Spacer for fixed navbar height - THIS IS THE KEY FIX */}
      <div className="h-20"></div> {/* This matches Navbar height */}

      {/* CategoryNavbar - scrolls with page */}
      <CategoryNavbar />
      <BannerHome />
      {/* Pass empty products array initially to prevent errors */}
      <FeaturedCateg products={[]} />
      <PopularProducts />
      <DailyBestSells />
      <ColsProducts />
      <ItemsHome />
      <Footer />
    </>
  );
};

export default Home;
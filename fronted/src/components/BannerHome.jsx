import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiTruck, FiSearch } from "react-icons/fi";
import { bannerStyles } from "../assets/dummyStyles";
import { features } from "../assets/Dummy";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

// Import your slider images
import Banner1 from "../assets/Banner1.jpeg";
import Banner2 from "../assets/Banner2.jpg";
import Banner3 from "../assets/Banner3.jpg";
import Banner4 from "../assets/Banner4.webp";
import Banner5 from "../assets/Banner5.jpg";
import Banner6 from "../assets/Banner6.webp";
import Banner7 from "../assets/Banner7.jpg";
import Banner8 from "../assets/Banner8.jpg";
import Banner9 from "../assets/Banner9.webp";

const BannerHome = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 800,
    slidesToShow: 1,
    slidesToScroll: 1,
    fade: true,
    arrows: false, 
    autoplay: true,
    autoplaySpeed: 2500,
    pauseOnHover: false,
  };

  // Slider images array
  const sliderImages = [
    Banner1,
    Banner2,
    Banner3,
    Banner4,
    Banner5,
    Banner6,
    Banner7,
    Banner8,
    Banner9
  ];

  const handleSearch = (e) => setSearchTerm(e.target.value);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTerm = searchTerm.trim();

    if (trimmedTerm) {
      if (onSearch) {
        const searchWords = trimmedTerm.toLowerCase().split(/\s+/);
        onSearch(searchWords.join(" "));
      } else {
        navigate(`/items?search=${encodeURIComponent(trimmedTerm)}`);
      }
      setSearchTerm("");
    }
  };

  return (
    <div className="relative overflow-hidden pt-0">
      {/* Background Gradient */}
      <div className={bannerStyles.backgroundGradient}></div>

      {/* Decorative circles */}
      <div className="hidden sm:block absolute top-6 left-6 w-20 h-20 rounded-full bg-teal-100 opacity-30"></div>
      <div className="hidden md:block absolute bottom-12 right-28 w-32 h-32 rounded-full bg-seafoam-200 opacity-30"></div>
      <div className="hidden lg:block absolute top-1/3 right-1/4 w-16 h-16 rounded-full bg-mint-200 opacity-30"></div>

      <div className="relative z-10 mt-2 sm:mt-4 lg:mt-5 max-w-full mx-auto px-3 sm:px-4 md:px-6 py-3 sm:py-6 md:py-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 items-center">
          {/* LEFT CONTENT */}
          <div className="text-center md:text-left">
            <div className={bannerStyles.tag}>
              <span className="flex items-center text-sm sm:text-base">
                <FiTruck className="mr-2" /> Free delivery on orders over Rs.500
              </span>
            </div>

            <h1 className={bannerStyles.heading}>
              Fresh{" "}
              <span className={bannerStyles.headingItalic}>Groceries</span>
              <br /> Delivered to Your Door
            </h1>
            <p className={bannerStyles.paragraph}>
              Discover the freshest produce, top-quality goods, and pantry
              essentials—all delivered within 24 hours.
            </p>

            <form onSubmit={handleSubmit} className={bannerStyles.form}>
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearch}
                placeholder="Search for fruits, meats, dairy..."
                className={bannerStyles.input}
              />
              <button type="submit" className={bannerStyles.searchButton}>
                <FiSearch className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </form>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-10">
              {features.map((f, i) => (
                <div key={i} className={bannerStyles.featureItem}>
                  <div className="text-teal-600 mb-1">{f.icon}</div>
                  <span className={bannerStyles.featureText}>{f.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT IMAGE SLIDER - Original box with rotating images */}
          <div className="relative flex justify-center">
            <div className={bannerStyles.imageContainer}>
              <div className={bannerStyles.imageInner}>
                <Slider {...sliderSettings} className="h-full">
                  {sliderImages.map((image, index) => (
                    <div key={index} className="outline-none h-full">
                      <img
                        src={image}
                        alt={`Banner ${index + 1}`}
                        className="object-cover w-full h-full min-w-full min-h-full"
                        style={{
                          objectFit: 'cover',
                          objectPosition: 'center center'
                        }}
                      />
                    </div>
                  ))}
                </Slider>
              </div>
            </div>

            <div className="hidden sm:block absolute -top-4 -right-4 w-20 h-20 rounded-full bg-mint-200 opacity-20"></div>
            <div className="hidden md:block absolute -bottom-4 -left-4 w-28 h-28 rounded-full bg-teal-100 opacity-20"></div>
            <div className="hidden lg:block absolute top-1/4 -left-6 w-20 h-20 rounded-full bg-seafoam-100 opacity-20"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannerHome;
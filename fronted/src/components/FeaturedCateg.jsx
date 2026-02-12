import React, { useState, useEffect } from 'react';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";


const FeaturedCateg = ({ products = [], onCategoryClick }) => {
  const [displayedCategories, setDisplayedCategories] = useState([]);
  const [displayedProducts, setDisplayedProducts] = useState([]);

  // All categories data from first file
  const [allCategories] = useState([
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-13.png", bgColor: "#fffccb" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-12.png", bgColor: "#ecffec" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-11.png", bgColor: "#f2fce4" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-9.png", bgColor: "#fff3eb" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-8.png", bgColor: "#fff3ff" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-7.png", bgColor: "#f2fce4" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-6.png", bgColor: "#f2fce4" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-5.png", bgColor: "#fffccb" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-4.png", bgColor: "#f2fce4" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-3.png", bgColor: "#ecffec" },
    {image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-2.png", bgColor: "#fff3eb" },
    { image: "https://nest-frontend-v6.netlify.app/assets/imgs/shop/cat-1.png", bgColor: "#fff3ff" }
  ]);


  // Slider settings for featured categories - showing 6 items
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
        }
      },
      {
        breakpoint: 640,
        settings: {
          slidesToShow: 2,
        }
      }
    ]
  };

  // Auto rotation interval reference
  const rotationIntervalRef = React.useRef(null);

  // Function to shuffle array randomly
  const shuffleArray = (array) => {
    if (!array || !Array.isArray(array)) return [];
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Function to select random categories
  const getRandomCategories = (allCats, count = 6) => {
    if (!allCats || !Array.isArray(allCats) || allCats.length <= count) return allCats || [];
    return shuffleArray(allCats).slice(0, count);
  };

  // Function to select random products
  const getRandomProducts = (allProducts, count = 12) => {
    if (!allProducts || !Array.isArray(allProducts) || allProducts.length <= count) return allProducts || [];
    return shuffleArray(allProducts).slice(0, count);
  };

  // Function to rotate categories automatically
  const startCategoryRotation = () => {
    // Rotate categories every 10 seconds
    const categoryInterval = setInterval(() => {
      setDisplayedCategories(currentCategories => {
        const newCategories = getRandomCategories(allCategories, 6);
        return newCategories;
      });
    }, 10000); // Rotate every 10 seconds

    return categoryInterval;
  };

  // Function to rotate products automatically
  const startProductRotation = () => {
    if (products && products.length > 0) {
      // Clear existing interval
      if (rotationIntervalRef.current) {
        clearInterval(rotationIntervalRef.current);
      }

      // Start new interval - rotate every 8 seconds
      rotationIntervalRef.current = setInterval(() => {
        setDisplayedProducts(currentProducts => {
          if (!products || products.length <= 12) return currentProducts;

          // Get new random products
          const newProducts = getRandomProducts(products, 12);
          return newProducts;
        });
      }, 8000); // Rotate every 8 seconds
    }
  };

  // Initialize categories and products
  useEffect(() => {
    // Set random categories for display
    const randomCategories = getRandomCategories(allCategories, 6);
    setDisplayedCategories(randomCategories);

    // Set random products for display
    if (products && products.length > 0) {
      const randomProducts = getRandomProducts(products, 12);
      setDisplayedProducts(randomProducts);
    }

    // Start automatic rotation
    startProductRotation();
    const categoryInterval = startCategoryRotation();

    // Cleanup intervals on component unmount
    return () => {
      if (rotationIntervalRef.current) {
        clearInterval(rotationIntervalRef.current);
      }
      clearInterval(categoryInterval);
    };
  }, [products]);

  // Refresh when component becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        // Refresh random categories
        const randomCategories = getRandomCategories(allCategories, 6);
        setDisplayedCategories(randomCategories);

        // Refresh random products when page becomes visible again
        if (products && products.length > 0) {
          const randomProducts = getRandomProducts(products, 12);
          setDisplayedProducts(randomProducts);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [products]);

  // Safe function for category click
  const handleCategoryClick = (categoryName) => {
    if (onCategoryClick && typeof onCategoryClick === 'function') {
      onCategoryClick(categoryName);
    }
  };

  return (
    <div className="w-full bg-white py-12 px-4">
      <div className="max-w-full mx-auto">
        {/* Featured Categories Section */}
        <div className="flex justify-center items-center gap-4 mb-10">
          <h2 className="text-4xl font-bold text-gray-800 text-center">
            Featured Categories
          </h2>
        </div>

        <Slider {...sliderSettings} className="featured-categories-slider mb-4">
          {displayedCategories && displayedCategories.map((category, index) => (
            <div key={index} className="px-3 focus:outline-none">
              <div
                className="bg-white rounded-xl p-6 text-center cursor-pointer transition-all duration-500 hover:shadow-2xl border-2 border-gray-100 group transform hover:-translate-y-2"
                style={{ backgroundColor: category.bgColor }}
                onClick={() => handleCategoryClick(category.name)}
              >
                <div className="w-24 h-24 mx-auto mb-4 transform group-hover:scale-110 transition-transform duration-300">
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-contain drop-shadow-lg"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://via.placeholder.com/96x96?text=No+Image';
                    }}
                  />
                </div>
                <h5 className="font-bold text-gray-800 text-lg mb-2 group-hover:text-green-700 transition-colors">
                  {category.name}
                </h5>
                <p className="text-sm text-gray-600 font-medium">
                  {category.items}
                </p>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      {/* Custom slider styles */}
      <style jsx>{`
        .featured-categories-slider .slick-prev,
        .featured-categories-slider .slick-next {
          width: 50px;
          height: 50px;
          background: #16a34a;
          border-radius: 50%;
          z-index: 10;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.3);
        }
        .featured-categories-slider .slick-prev:hover,
        .featured-categories-slider .slick-next:hover {
          background: #15803d;
          transform: scale(1.1);
        }
        .featured-categories-slider .slick-prev {
          left: -60px;
        }
        .featured-categories-slider .slick-next {
          right: -60px;
        }
        .featured-categories-slider .slick-prev:before,
        .featured-categories-slider .slick-next:before {
          color: white;
          font-size: 20px;
          font-weight: bold;
        }
        @media (max-width: 768px) {
          .featured-categories-slider .slick-prev {
            left: -25px;
          }
          .featured-categories-slider .slick-next {
            right: -25px;
          }
        }
      `}</style>
    </div>
  );
};

export default FeaturedCateg;
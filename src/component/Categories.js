import React, { useState } from "react";
import "./Categories.css";

const Categories = () => {
  const [current, setCurrent] = useState(0);
  const images = ["/img/bgimg1.jpg", "/img/bgimg2.jpg", "/img/bgimg3.jpg"];

  const prevSlide = () =>
    setCurrent((prev) => (prev - 1 + images.length) % images.length);
  const nextSlide = () => setCurrent((prev) => (prev + 1) % images.length);

  return (
    <div>
      <div
        className="categories-slider"
        style={{ "--bg-image": `url(${images[current]})` }}
      >
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt={`slide-${i}`}
            className={`categories-image ${i === current ? "active" : ""}`}
          />
        ))}

        <button onClick={prevSlide} className="categories-btn left-btn">‹</button>
        <button onClick={nextSlide} className="categories-btn right-btn">›</button>
      </div>

<div className="ticker">
  <div className="ticker__wrap">
    {Array(4).fill(
      <span className="ticker__item">
        Prime Shoes, 6QCC+PRR, Gaushala Bazar In Rd, Phagwara, Punjab 144401
      </span>
    )}
  </div>
</div>



    </div>
  );
};

export default Categories;

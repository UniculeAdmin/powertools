import { useState, useEffect } from 'react';
import './Hero.css';

const slides = [
    {
        id: 1,
        image: "/images/hero1.png",
        title: "Unleash the Power",
        subtitle: "Premium tools for professional results",
    },
    {
        id: 2,
        image: "/images/hero2.png",
        title: "Built To Last",
        subtitle: "Durability you can trust on any job site",
    },
    {
        id: 3,
        image: "/images/hero3.png",
        title: "Precision Engineering",
        subtitle: "Accuracy in every cut and drill",
    },
];

const Hero = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    };

    return (
        <section className="hero">
            {slides.map((slide, index) => (
                <div
                    key={slide.id}
                    className={`hero-slide ${index === currentSlide ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${slide.image})` }}
                >
                    <div className="hero-content">
                        <h1>{slide.title}</h1>
                        <p>{slide.subtitle}</p>
                    </div>
                </div>
            ))}

            <button className="slider-arrow prev" onClick={prevSlide}>&#10094;</button>
            <button className="slider-arrow next" onClick={nextSlide}>&#10095;</button>

            <div className="hero-dots">
                {slides.map((_, index) => (
                    <span
                        key={index}
                        className={`dot ${index === currentSlide ? 'active' : ''}`}
                        onClick={() => setCurrentSlide(index)}
                    />
                ))}
            </div>
        </section>
    );
};

export default Hero;

import { useRef } from 'react';
import { brands } from '../data/mockData';
import './Brands.css';

const Brands = ({ onBrandSelect, activeBrandId }) => {
    const scrollRef = useRef(null);

    const scrollLeft = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollRef.current) {
            scrollRef.current.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    return (
        <section className="section brands-section">
            <div className="container">
                <div className="brands-header">
                    <h2 className="section-title">Our Brands</h2>
                    <div className="brands-nav">
                        <button className="scroll-btn left" onClick={scrollLeft}>&lt;</button>
                        <button className="scroll-btn right" onClick={scrollRight}>&gt;</button>
                    </div>
                </div>

                <div className="brands-container">
                    <div className="brands-list" ref={scrollRef}>
                        {brands.map((brand) => (
                            <div
                                key={brand.id}
                                className={`brand-card ${activeBrandId === brand.id ? 'active' : ''}`}
                                onClick={() => onBrandSelect(brand.id)}
                            >
                                <img src={brand.logo} alt={brand.name} className="brand-logo" />
                                <h3>{brand.name}</h3>
                                <a
                                    href={brand.website}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn brand-btn"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    Visit Website
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Brands;

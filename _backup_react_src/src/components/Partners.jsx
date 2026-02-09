import { partners } from '../data/mockData';
import './Partners.css';

const Partners = () => {
    // Duplicate partners list effectively to allow seamless loop
    const displayPartners = [...partners, ...partners, ...partners, ...partners];

    return (
        <section className="section partners-section">
            <div className="container">
                <h2 className="section-title">Our Partners</h2>
                <div className="partners-marquee">
                    <div className="partners-track">
                        {displayPartners.map((partner, index) => (
                            <div key={`${partner.id}-${index}`} className="partner-logo">
                                <img src={partner.logo} alt={partner.name} />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Partners;

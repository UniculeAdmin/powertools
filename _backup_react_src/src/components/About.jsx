import { companyInfo } from '../data/mockData';
import './About.css';

const About = () => {
    return (
        <section className="section about-section">
            <div className="container">
                <h2 className="section-title">Who We Are</h2>
                <div className="about-content">
                    <p className="company-description">{companyInfo.description}</p>
                </div>
            </div>
        </section>
    );
};

export default About;

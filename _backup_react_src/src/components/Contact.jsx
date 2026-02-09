import { companyInfo } from '../data/mockData';
import './Contact.css';

const Contact = () => {
    return (
        <section className="section contact-section">
            <div className="container">
                <h2 className="section-title">Contact Us</h2>

                <div className="contact-container">
                    <div className="contact-info">
                        <h3>Get In Touch</h3>
                        <p className="contact-desc">
                            Have questions about our products or need support? Reach out to us.
                        </p>

                        <div className="info-item">
                            <strong>Address:</strong>
                            <p>{companyInfo.address}</p>
                        </div>

                        <div className="info-item">
                            <strong>Phone:</strong>
                            <p>{companyInfo.phone}</p>
                        </div>

                        <div className="info-item">
                            <strong>Email:</strong>
                            <p>{companyInfo.email}</p>
                        </div>

                        <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
                            <input type="text" placeholder="Your Name" />
                            <input type="email" placeholder="Your Email" />
                            <textarea placeholder="Message" rows="4"></textarea>
                            <button className="btn">Send Message</button>
                        </form>
                    </div>

                    <div className="map-container">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d31396.90367296066!2d76.095434!3d10.415865!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba7ede084e8574d%3A0x6b40552723145009!2sTriprayar%2C%20Kerala!5e0!3m2!1sen!2sin!4v1706646500000!5m2!1sen!2sin"
                            width="100%"
                            height="100%"
                            style={{ border: 0 }}
                            allowFullScreen=""
                            loading="lazy"
                            referrerPolicy="no-referrer-when-downgrade"
                            title="Google Map"
                        ></iframe>
                    </div>
                </div>
            </div>

            <footer className="footer">
                <p>&copy; {new Date().getFullYear()} {companyInfo.name}. All rights reserved.</p>
            </footer>
        </section>
    );
};

export default Contact;

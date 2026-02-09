import { useEffect } from 'react';
import { brands } from '../data/mockData';
import './ProductModal.css';

const ProductModal = ({ product, onClose }) => {
    if (!product) return null;

    const productBrand = brands.find(b => b.id === product.brandId);

    // Prevent background scrolling when modal is open
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
                <button className="close-btn" onClick={onClose}>&times;</button>

                <div className="modal-body">
                    <div className="modal-image-container">
                        <img src={product.image} alt={product.name} />
                    </div>

                    <div className="modal-details">
                        <span className="modal-brand">{productBrand?.name}</span>
                        <h2>{product.name}</h2>
                        <p className="modal-price">{product.price}</p>
                        <p className="modal-description">{product.description}</p>

                        <button className="btn modal-action-btn">Buy Now</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;

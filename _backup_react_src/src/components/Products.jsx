import { useState } from 'react';
import { products, brands } from '../data/mockData';
import ProductModal from './ProductModal';
import './Products.css';

const Products = ({ activeBrandId }) => {
    const [selectedProduct, setSelectedProduct] = useState(null);

    const getFilteredProducts = () => {
        if (activeBrandId) {
            return products.filter(p => p.brandId === activeBrandId);
        }
        return products.filter(p => p.featured);
    };

    const displayProducts = getFilteredProducts();
    const activeBrandName = activeBrandId ? brands.find(b => b.id === activeBrandId)?.name : null;
    const sectionTitle = activeBrandId ? `${activeBrandName} Products` : "Featured Products";

    return (
        <section className={`section products-section ${activeBrandId ? 'brand-view' : 'default-view'}`}>
            <div className="container">
                <h2 className="section-title">{sectionTitle}</h2>

                {/* Mobile prompt when no brand selected */}
                {!activeBrandId && (
                    <div className="mobile-listing-prompt">
                        <p>Please select a brand from above to view products.</p>
                    </div>
                )}

                {displayProducts.length === 0 ? (
                    <p className="no-products">No products found for this section.</p>
                ) : (
                    <div className="products-grid">
                        {displayProducts.map(product => {
                            const brand = brands.find(b => b.id === product.brandId);
                            return (
                                <div
                                    key={product.id}
                                    className="product-card"
                                    onClick={() => setSelectedProduct(product)}
                                >
                                    <div className="product-image">
                                        <img src={product.image} alt={product.name} />
                                        <div className="product-overlay">
                                            <span>View Details</span>
                                        </div>
                                    </div>
                                    <div className="product-info">
                                        <span className="product-brand">{brand?.name}</span>
                                        <h3>{product.name}</h3>
                                        <p className="product-price">{product.price}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <ProductModal
                product={selectedProduct}
                onClose={() => setSelectedProduct(null)}
            />
        </section>
    );
};

export default Products;

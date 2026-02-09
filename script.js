
// Data Loading Logic
let appData = {
    brands: [],
    products: [],
    partners: [],
    companyInfo: {},
    heroSlides: [],
    services: [],
    sectionVisibility: {},
    footerData: {}
};

// Aliases for easier access (will be populated after fetch)
let brands = [];
let products = [];
let partners = [];
let companyInfo = {};
let heroSlides = [];
let services = [];

// App State
let activeBrandId = null;
let currentSlide = 0;
let slideInterval;

async function fetchData() {
    try {
        const res = await fetch('/api/init'); // Relative path for hosted/LAN access
        if (!res.ok) throw new Error('Failed to fetch data');
        const data = await res.json();

        appData = data;
        brands = appData.brands || [];
        products = appData.products || [];
        partners = appData.partners || [];
        companyInfo = appData.companyInfo || {};
        heroSlides = appData.heroSlides || [];
        services = appData.services || [];

        // Re-run renders now that data is present
        initHero();
        renderBrands();
        renderProducts();
        initPartners();
        renderCompanyDetails();
        renderServices();
        renderFooter();
        applyVisibilitySettings();

    } catch (err) {
        console.error('Error fetching data:', err);
        // Fallback or Alert? 
        // For now, simple alert
        // alert("Failed to load website content. Please ensure server is running.");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initScrollToTop();
    initContactFormListeners(); // Renamed to be specific (we will separate logic)

    // Verify page type if needed, but fetchData handles data for all
    fetchData();
});

function initContactFormListeners() {
    const form = document.querySelector('.contact-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            alert('Message Sent (Demo)');
            form.reset();
        });
    }
}

function applyVisibilitySettings() {
    const visibility = appData.sectionVisibility;
    if (!visibility) return; // Legacy data safe

    // Helper to hide ID and Nav Link
    const toggleSection = (id, linkText, isVisible) => {
        // Section
        const el = document.querySelector(id);
        if (el) el.style.display = isVisible ? 'block' : 'none';

        // Nav Link (find by text content)
        const navLinks = document.querySelectorAll('.nav-links li a');
        navLinks.forEach(link => {
            if (link.textContent.trim() === linkText) {
                link.parentElement.style.display = isVisible ? 'block' : 'none';
            }
        });
    };

    // 1. Hero
    const hero = document.querySelector('.hero');
    if (hero) hero.style.display = visibility.hero !== false ? 'block' : 'none';

    // 2. About
    toggleSection('#about-section', 'About Us', visibility.about !== false);

    // 3. Brands
    toggleSection('#brands-section', 'Brands', visibility.brands !== false);

    // 4. Products
    toggleSection('#products-section', 'Products', visibility.products !== false);

    // Services (Check visibility AND data existence)
    const hasServices = appData.services && appData.services.length > 0;
    toggleSection('#services-section', 'Our Services', (visibility.services !== false) && hasServices);

    // Bind View All Button (Once)
    const viewAllBtn = document.getElementById('view-all-btn');
    if (viewAllBtn && !viewAllBtn.hasAttribute('data-bound')) {
        viewAllBtn.addEventListener('click', () => {
            setActiveBrand(null); // Clear filter
        });
        viewAllBtn.setAttribute('data-bound', 'true');
    }

    // 5. Partners
    const partners = document.querySelector('.partners-section');
    if (partners) partners.style.display = visibility.partners !== false ? 'block' : 'none';

    // 6. Contact
    toggleSection('#contact-section', 'Contact Us', visibility.contact !== false);
    // Special case for Contact Page Link visibility handled by toggleSection above
}

function renderCompanyDetails() {
    // 1. Navbar Logo
    const logoContainer = document.querySelector('.logo');
    if (companyInfo.logo) {
        logoContainer.innerHTML = `<img src="${companyInfo.logo}" alt="${companyInfo.name}" class="company-logo">`;
    } else {
        logoContainer.innerHTML = `
          <span class="logo-icon">⚡</span>
          <span class="logo-text">${companyInfo.name}</span>
        `;
    }

    // 2. About Section
    const descEl = document.querySelector('.company-description');
    if (descEl) descEl.textContent = companyInfo.description;

    // 3. Contact Section
    const addrEl = document.querySelector('.address-text');
    if (addrEl) addrEl.textContent = companyInfo.address;

    const phoneEl = document.querySelector('.phone-text');
    if (phoneEl) phoneEl.textContent = companyInfo.phone;

    const emailEl = document.querySelector('.email-text');
    if (emailEl) emailEl.textContent = companyInfo.email;

    // 4. Contact Map
    const iframe = document.getElementById('contact-map-iframe');
    if (iframe && companyInfo.mapUrl) {
        iframe.src = companyInfo.mapUrl;
    }

    // 5. Footer (Managed by renderFooter(), redundant sync removed)

    // 6. Favicon
    if (companyInfo.favicon) {
        let link = document.querySelector("link[rel~='icon']");
        if (!link) {
            link = document.createElement('link');
            link.rel = 'shortcut icon';
            document.head.appendChild(link);
        }
        link.href = companyInfo.favicon;
    }
}

function renderFooter() {
    const info = companyInfo; // Alias
    const footerData = appData.footerData || { aboutText: '' };

    // Col 1: Info
    const addressEls = document.querySelectorAll('.footer-info .address-text');
    addressEls.forEach(el => el.textContent = info.address);
    const emailEls = document.querySelectorAll('.footer-info .email-text');
    emailEls.forEach(el => el.textContent = info.email);
    const phoneEls = document.querySelectorAll('.footer-info .phone-text');
    phoneEls.forEach(el => el.textContent = info.phone);

    // Col 2: About
    const aboutEl = document.querySelector('.footer-about-text');
    if (aboutEl) aboutEl.textContent = footerData.aboutText;

    // Bottom
    const footerName = document.querySelector('.footer-name');
    if (footerName) footerName.textContent = info.name;

    const footerYear = document.querySelector('.footer-year');
    if (footerYear) footerYear.textContent = new Date().getFullYear();
}

// --- Navbar Logic ---
function initNavbar() {
    const navbar = document.querySelector('.navbar');
    const mobileMenuIcon = document.querySelector('.mobile-menu-icon');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links li');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    mobileMenuIcon.addEventListener('click', () => {
        const isOpen = navLinks.classList.contains('active');
        if (isOpen) {
            navLinks.classList.remove('active');
            mobileMenuIcon.textContent = '☰';
        } else {
            navLinks.classList.add('active');
            mobileMenuIcon.textContent = '✕';
        }
    });

    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            // If it's a hash link on the same page
            if (href.startsWith('#')) {
                e.preventDefault();
                const sectionId = href.substring(1);
                scrollToSection(sectionId);
            }
            // If different page, let it navigate naturally

            // Close mobile menu
            navLinks.classList.remove('active');
            mobileMenuIcon.textContent = '☰';
        });
    });

    const logo = document.querySelector('.logo');
    logo.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', (e) => {
        if (window.innerWidth <= 768) {
            const isOpen = navLinks.classList.contains('active');
            if (isOpen && !navLinks.contains(e.target) && e.target !== mobileMenuIcon) {
                navLinks.classList.remove('active');
                mobileMenuIcon.textContent = '☰';
            }
        }
    });
}

function scrollToSection(id) {
    const element = document.getElementById(id);
    if (element) {
        const headerOffset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
        });
    }
}

// --- Hero Logic ---
function initHero() {
    // Safety check
    if (!document.querySelector('.hero')) return;

    renderHeroSlides();
    startSlideInterval();

    const prevBtn = document.querySelector('.slider-arrow.prev');
    const nextBtn = document.querySelector('.slider-arrow.next');

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            changeSlide(-1);
            resetSlideInterval();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            changeSlide(1);
            resetSlideInterval();
        });
    }
}

function renderHeroSlides() {
    const heroContainer = document.querySelector('.hero');
    if (!heroContainer) return;
    // Keep arrows and dots container
    const existingSlides = heroContainer.querySelectorAll('.hero-slide');
    existingSlides.forEach(el => el.remove());

    const dotsContainer = document.querySelector('.hero-dots');
    dotsContainer.innerHTML = '';

    const validSlides = heroSlides.filter(s => !s.disabled); // Filter enabled slides

    validSlides.forEach((slide, index) => {
        // Create Side
        const slideEl = document.createElement('div');
        slideEl.className = `hero-slide ${index === currentSlide ? 'active' : ''}`;
        slideEl.style.backgroundImage = `url(${slide.image})`;

        const content = document.createElement('div');
        content.className = 'hero-content';
        content.innerHTML = `
            <h1>${slide.title}</h1>
            <p>${slide.subtitle}</p>
        `;
        slideEl.appendChild(content);

        // Prepend so arrows remain on top in z-index order/dom order if css relies on it, 
        // but absolute positioning handles z-index. 
        // We'll just append to container, ensuring arrows/dots are after or z-indexed.
        // Let's insert before the arrows.
        const firstArrow = heroContainer.querySelector('.slider-arrow');
        heroContainer.insertBefore(slideEl, firstArrow);


        // Create Dot
        const dot = document.createElement('span');
        dot.className = `dot ${index === currentSlide ? 'active' : ''}`;
        dot.addEventListener('click', () => {
            currentSlide = index;
            updateSlides();
            resetSlideInterval();
        });
        dotsContainer.appendChild(dot);
    });
}


function changeSlide(direction) {
    const validSlides = heroSlides.filter(s => !s.disabled);
    if (validSlides.length === 0) return;
    currentSlide = (currentSlide + direction + validSlides.length) % validSlides.length;
    updateSlides();
}

function updateSlides() {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.dot');

    slides.forEach((slide, index) => {
        if (index === currentSlide) {
            slide.classList.add('active');
        } else {
            slide.classList.remove('active');
        }
    });

    dots.forEach((dot, index) => {
        if (index === currentSlide) {
            dot.classList.add('active');
        } else {
            dot.classList.remove('active');
        }
    });
}

function startSlideInterval() {
    slideInterval = setInterval(() => {
        changeSlide(1);
    }, 5000);
}

function resetSlideInterval() {
    clearInterval(slideInterval);
    startSlideInterval();
}

// --- Brands Logic ---
function renderBrands() {
    const list = document.querySelector('.brands-list');
    const grid = document.querySelector('.all-brands-grid');

    // If neither exists, exit (e.g., contact page without brands)
    if (!list && !grid) return;

    // Target Container
    const container = grid || list;
    container.innerHTML = '';

    // List (Home Page) - No duplication to avoid confusion, using ping-pong scroll instead
    const itemsToRender = brands;

    itemsToRender.forEach(brand => {
        const card = document.createElement('div');
        // If grid, we don't need 'brand-card' to be carousel item sized, but CSS handles .brand-card generic styles.
        // We might want to remove 'active' logic on All Brands page if selection isn't needed there, 
        // but keeping it consistent is fine. Grid usually doesn't need active state highlighting 
        // unless it filters products on that page (which we haven't built).
        // For Homepage (list), keep active logic.
        const isActive = activeBrandId === brand.id && list;

        card.className = `brand-card ${isActive ? 'active' : ''}`;

        // New Structure: Logo as bg/centered, Name, External Icon
        card.innerHTML = `
            <img src="${brand.logo}" alt="${brand.name}" class="brand-logo" />
            <h3>${brand.name}</h3>
            <a href="${brand.website}" target="_blank" rel="noreferrer" class="brand-external-icon" title="Visit Website">↗</a>
        `;

        // Stop propagation for the external link
        const link = card.querySelector('.brand-external-icon');
        if (link) link.addEventListener('click', (e) => e.stopPropagation());

        // Card Click Interaction
        card.addEventListener('click', () => {
            // If on homepage, set active and scroll.
            if (list) {
                setActiveBrand(brand.id);
            }
            // If on all-brands page, maybe navigate to home with query param? 
            // Or just do nothing for now as per req "View All Brands" just views them.
            // Requirement said "Redirecting to their website" icon.
            // Clicking the block itself... "size increases... logo seen... icon appear".
            // It doesn't explicitly say clicking the block does anything else.
        });

        container.appendChild(card);
    });

    // Scroll buttons logic (Only for Homepage list)
    if (list) {
        setupBrandScrolling(list);
    }
}

let brandScrollInterval;
let isBrandHovered = false;

function setupBrandScrolling(list) {
    // 1. Buttons
    const leftBtn = document.querySelector('.scroll-btn.left');
    const rightBtn = document.querySelector('.scroll-btn.right');

    // Remove old listeners? They are anonymous, so adding new ones stacks. 
    // Ideally we should replace elements or use named functions.
    // For now, let's clone node to wipe listeners.
    if (leftBtn) {
        const newLeft = leftBtn.cloneNode(true);
        leftBtn.parentNode.replaceChild(newLeft, leftBtn);
        newLeft.addEventListener('click', () => {
            list.scrollBy({ left: -300, behavior: 'smooth' });
        });
    }
    if (rightBtn) {
        const newRight = rightBtn.cloneNode(true);
        rightBtn.parentNode.replaceChild(newRight, rightBtn);
        newRight.addEventListener('click', () => {
            list.scrollBy({ left: 300, behavior: 'smooth' });
        });
    }

    // 2. Hover Pause
    list.addEventListener('mouseenter', () => { isBrandHovered = true; });
    list.addEventListener('mouseleave', () => { isBrandHovered = false; });

    // 3. Auto Scroll
    startBrandAutoScroll(list);
}

let brandScrollDirection = 1;

function startBrandAutoScroll(list) {
    if (brandScrollInterval) clearInterval(brandScrollInterval);

    brandScrollInterval = setInterval(() => {
        if (!list || isBrandHovered) return;

        const maxScroll = list.scrollWidth - list.clientWidth;
        if (maxScroll <= 0) return; // No scroll needed if content fits

        if (list.scrollLeft >= maxScroll) {
            brandScrollDirection = -1;
        } else if (list.scrollLeft <= 0) {
            brandScrollDirection = 1;
        }

        list.scrollLeft += brandScrollDirection;
    }, 20);
}

function setActiveBrand(id) {
    if (activeBrandId === id) {
        // Toggle off if clicking same? React code didn't toggle off explicitly shown, 
        // but let's assume valid selection. 
        // Wait, React code: setActiveBrandId(brand.id) -> sets it always.
        // What if I want to go back to "Featured"? Usually clicking again might toggle, or a "Clear" button.
        // For now, I'll follow React logic: just set it. 
        // Actually, let's allow toggling off to see featured again? 
        // React code: setActiveBrandId(brandId). No toggle logic. 
        activeBrandId = id;
    } else {
        activeBrandId = id;
    }

    // Update UI
    document.querySelectorAll('.brand-card').forEach(card => card.classList.remove('active'));
    // We need to find the card. regenerating list is valid but inefficient. 
    // Just re-render list is easiest to sync "active" class logic.
    renderBrands();

    // Scroll to products
    const productsSection = document.getElementById('products-section');
    if (productsSection && window.innerWidth > 768) {
        const headerOffset = 80;
        const elementPosition = productsSection.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }

    renderProducts();
}

// --- Products Logic ---
function renderProducts() {
    const container = document.querySelector('.products-section .container');
    if (!container) return; // Safety check
    const existingTitle = container.querySelector('.section-title');
    const existingGrid = container.querySelector('.products-grid');
    const existingNoProducts = container.querySelector('.no-products');
    const existingMobilePrompt = container.querySelector('.mobile-listing-prompt');

    // Clean up
    if (existingGrid) existingGrid.remove();
    if (existingNoProducts) existingNoProducts.remove();
    if (existingMobilePrompt) existingMobilePrompt.remove();

    // Determine data
    let displayProducts = [];
    if (activeBrandId) {
        displayProducts = products.filter(p => p.brandId === activeBrandId);
        const brand = brands.find(b => b.id === activeBrandId);
        existingTitle.textContent = `${brand.name} Products`;
        document.querySelector('.products-section').classList.add('brand-view');
        document.querySelector('.products-section').classList.remove('default-view');
        document.querySelector('.products-section').classList.remove('default-view');
        existingTitle.style.display = 'block'; // Ensure visible
        document.getElementById('view-all-btn').style.display = 'inline-block';
    } else {
        displayProducts = products; // Show ALL products by default
        existingTitle.textContent = "All Products";
        document.querySelector('.products-section').classList.remove('brand-view');
        document.querySelector('.products-section').classList.add('default-view');
        document.getElementById('view-all-btn').style.display = 'none';
    }

    // Create Mobile Prompt (Only if we decide to hide, but we are showing all now. 
    // However, if we keep the prompt logic it might show up above the grid.
    // User asked for "All products visible", so let's removing the prompt logic or ensuring grid shows.)
    if (existingMobilePrompt) existingMobilePrompt.remove();
    // We don't create prompt anymore as we show products.


    if (displayProducts.length === 0) {
        const p = document.createElement('p');
        p.className = 'no-products';
        p.textContent = 'No products found for this section.';
        container.appendChild(p);
        return;
    }

    const grid = document.createElement('div');
    grid.className = 'products-grid';

    displayProducts.forEach(product => {
        const brand = brands.find(b => b.id === product.brandId);
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" />
                <div class="product-overlay">
                    <span>View Details</span>
                </div>
            </div>
            <div class="product-info">
                <span class="product-brand">${brand ? brand.name : ''}</span>
                <h3>${product.name}</h3>
                <p class="product-price">${product.price}</p>
            </div>
        `;
        card.addEventListener('click', () => openModal(product));
        grid.appendChild(card);
    });

    container.appendChild(grid);
}

// --- Product Modal Logic ---
function openModal(product) {
    const modal = document.getElementById('product-modal');
    const productBrand = brands.find(b => b.id === product.brandId);

    modal.innerHTML = `
        <div class="modal-content">
            <button class="close-btn">&times;</button>
            <div class="modal-body">
                <div class="modal-image-container">
                    <img src="${product.image}" alt="${product.name}" />
                </div>
                <div class="modal-details">
                    <span class="modal-brand">${productBrand ? productBrand.name : ''}</span>
                    <h2>${product.name}</h2>
                    <p class="modal-price">${product.price}</p>
                    <p class="modal-description">${product.description}</p>
                    <button class="btn modal-action-btn">Buy Now</button>
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    // Close handlers
    modal.querySelector('.close-btn').addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    // Stop prop on content (handled by e.target check, but explicit is fine)
    modal.querySelector('.modal-content').addEventListener('click', e => e.stopPropagation());
}

function closeModal() {
    const modal = document.getElementById('product-modal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// --- Partners Logic ---
function initPartners() {
    const track = document.querySelector('.partners-track');
    if (!track) return;

    track.innerHTML = '';
    // Duplicate 4 times like in React code
    const displayPartners = [...partners, ...partners, ...partners, ...partners];

    displayPartners.forEach((partner, index) => {
        const div = document.createElement('div');
        div.className = 'partner-logo';
        div.innerHTML = `<img src="${partner.logo}" alt="${partner.name}" />`;
        track.appendChild(div);
    });
}



// --- Scroll to Top Logic ---
function initScrollToTop() {
    const scrollTopBtn = document.getElementById('scroll-to-top');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add('visible');
        } else {
            scrollTopBtn.classList.remove('visible');
        }
    });

    scrollTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}

// --- Footer Logic ---
function renderFooter() {
    const company = appData.companyInfo;
    const year = new Date().getFullYear();

    // Footer Logo
    const footerLogoContainer = document.querySelector('.footer-logo');
    if (footerLogoContainer) {
        if (company.logo) {
            footerLogoContainer.innerHTML = `<img src="${company.logo}" alt="${company.name}" class="company-logo">`;
        } else {
            footerLogoContainer.innerHTML = `
              <span class="logo-icon">⚡</span>
              <span class="logo-text">${company.name || 'PowerTools'}</span>
            `;
        }
    }

    // Footer Info
    document.querySelector('.address-text').textContent = company.address || '';
    document.querySelector('.email-text').textContent = company.email || '';
    document.querySelector('.phone-text').textContent = company.phone || '';
    document.querySelector('.footer-about-text').textContent = company.description || '';

    // Copy
    document.querySelector('.footer-year').textContent = year;
    document.querySelector('.footer-name').textContent = company.name || 'PowerTools';

    // Social Links
    const social = JSON.parse(company.social_json || '{}');
    const socialContainer = document.createElement('div');
    socialContainer.className = 'footer-social';
    socialContainer.style.marginTop = '1rem';
    socialContainer.style.display = 'flex';
    socialContainer.style.gap = '1rem';

    if (social.facebook) socialContainer.innerHTML += `<a href="${social.facebook}" target="_blank" style="color:#fff">Facebook</a>`;
    if (social.instagram) socialContainer.innerHTML += `<a href="${social.instagram}" target="_blank" style="color:#fff">Instagram</a>`;
    if (social.twitter) socialContainer.innerHTML += `<a href="${social.twitter}" target="_blank" style="color:#fff">Twitter</a>`;
    if (social.linkedin) socialContainer.innerHTML += `<a href="${social.linkedin}" target="_blank" style="color:#fff">LinkedIn</a>`;
    if (social.whatsapp) socialContainer.innerHTML += `<a href="${social.whatsapp}" target="_blank" style="color:#fff">WhatsApp</a>`;

    const footerInfo = document.querySelector('.footer-info');
    // Remove old social if exists
    const oldSocial = footerInfo.querySelector('.footer-social');
    if (oldSocial) oldSocial.remove();

    if (socialContainer.innerHTML !== '') {
        footerInfo.appendChild(socialContainer);
    }
}

// --- Services Logic ---
function renderServices() {
    const container = document.getElementById('services-container');
    if (!container) return;

    if (!services || services.length === 0) {
        document.getElementById('services-section').style.display = 'none';
        return;
    }

    document.getElementById('services-section').style.display = 'block';

    container.innerHTML = services.map(service => `
        <div class="service-card">
            <img src="${service.image}" alt="${service.name}" class="service-image" loading="lazy">
            <div class="service-content">
                <h3 class="service-title">${service.name}</h3>
                <p class="service-description">${service.description || ''}</p>
            </div>
        </div>
    `).join('');
}


export const brands = [
  { id: 1, name: "DrillMaster", logo: "/images/logo_drillmaster.png", website: "https://example.com" },
  { id: 2, name: "PowerPro", logo: "/images/logo_powerpro.png", website: "https://example.com" },
  { id: 3, name: "BuildTech", logo: "/images/logo_buildtech.png", website: "https://example.com" },
  { id: 4, name: "HammerForce", logo: "/images/logo_hammerforce.png", website: "https://example.com" },
  { id: 5, name: "SawKing", logo: "/images/logo_sawking.png", website: "https://example.com" },
  { id: 6, name: "ToolX", logo: "/images/logo_toolx.png", website: "https://example.com" },
];

export const products = [
  {
    id: 1,
    name: "Cordless Drill 20V",
    brandId: 1,
    image: "/images/product_drill.png",
    price: "$89.99",
    description: "High performance cordless drill with long battery life.",
    featured: true,
  },
  {
    id: 2,
    name: "Angle Grinder",
    brandId: 2,
    image: "/images/product_grinder.png",
    price: "$59.99",
    description: "Heavy duty angle grinder for metal and stone working.",
    featured: true,
  },
  {
    id: 3,
    name: "Circular Saw",
    brandId: 3,
    image: "/images/product_saw.png",
    price: "$129.99",
    description: "Precision circular saw for wood cutting.",
    featured: false,
  },
  {
    id: 4,
    name: "Impact Driver",
    brandId: 1,
    image: "/images/product_driver.png",
    price: "$99.99",
    description: "Compact impact driver for tight spaces.",
    featured: true,
  },
  {
    id: 5,
    name: "Jigsaw",
    brandId: 5,
    image: "/images/product_jigsaw.png",
    price: "$69.99",
    description: "Variable speed jigsaw for versatile cutting.",
    featured: true,
  },
];

export const partners = [
  { id: 1, name: "Construction Co", logo: "/images/partner_construction.png" },
  { id: 2, name: "Home Fixers", logo: "/images/partner_homefixers.png" },
  { id: 3, name: "Build It All", logo: "/images/partner_builditall.png" },
];

export const companyInfo = {
  name: "PowerTools Inc.",
  description: "PowerTools Inc. is a leading provider of high-quality power tools for professionals and DIY enthusiasts. We partner with top brands to bring you the best equipment for your projects.",
  address: "Triprayar, Kerala, India",
  email: "contact@powertools.com",
  phone: "+1 (555) 123-4567",
};

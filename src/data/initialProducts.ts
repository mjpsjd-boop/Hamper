import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: "hamp-01",
    name: "Luxury Custom Blossom Wedding Ring Platter",
    description: "Exquisitely hand-embellished wooden ring platter adorned with premium silk roses, luxurious white pearls, and a customized gold-acrylic plate featuring the couple's engraved names. Handcrafted by Tasdiqa inside Jammu and Kashmir to make your Nikah or engagement ceremony truly memorable.",
    category: "Ring Platter",
    price: 3499,
    salePrice: 1499,
    image: "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.9,
    reviewsCount: 142,
    isSpinner: false,
    features: [
      "Bespoke laser-cut golden acrylic names engraving included",
      "Adorned with high-quality color-matched faux roses & pearls",
      "Sturdy premium wood-composite frame for lifelong memory",
      "Precompiled and safe shipping across all districts of J&K"
    ],
    status: 'active',
    salesCount: 142,
    stock: 12
  },
  {
    id: "hamp-02",
    name: "Royal Golden Foil Framed Nikah Contract (Certificate)",
    description: "A majestic custom-calligraphed Islamic Nikah wedding contract on 300gsm heavy ivory cardstock, decorated with elegant gold foil borders and traditional arabesque motifs. Framed securely in a luxurious shadow-box gold museum frame.",
    category: "Nikah Certificate",
    price: 2499,
    salePrice: 1199,
    image: "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1594122230689-45899d9e6f69?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    reviewsCount: 96,
    features: [
      "High-grade brilliant non-chipping gold foil design",
      "Custom names, dates, verse calligraphy, & witness text",
      "Comes complete with 2 signature custom feather pens",
      "Durable premium polystyrene glass frame protection"
    ],
    status: 'active',
    salesCount: 104,
    stock: 8
  },
  {
    id: "hamp-03",
    name: "Signature Fresh Organic Mehendi Henna Cones Pack (5 Cones)",
    description: "100% natural, premium organic henna cones freshly prepared by Tasdiqa using triple-filtered Rajasthani Sojat henna powder, lavender essential oil, sucrose, and water. Guarantees a rich, deep cherry-mahogany stain without chemicals, PPD, or synthetic dyes.",
    category: "Organic Henna",
    price: 399,
    salePrice: 199,
    image: "https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1582234372722-50d7ccc30ebd?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 5.0,
    reviewsCount: 218,
    features: [
      "Perfect silky smooth flow for custom fine lines",
      "No chemicals added — safe for children, brides and sensitive skin",
      "Infused with calming pure lavender & tea tree essential oils",
      "Leakproof cello casing with custom micro-opening pins"
    ],
    status: 'active',
    salesCount: 340,
    stock: 45
  },
  {
    id: "hamp-04",
    name: "Classic Premium Black Nidah Embroidered Abaya",
    description: "Modest elegance for special occasions. A luxury floor-sweeping designer abaya crafted from imported premium Nidah fabric. Embellished with beautiful direct-stitch black-and-silver embroidered lace patterns along the wide cuffs and margins.",
    category: "Designer Wear",
    price: 2999,
    salePrice: 1699,
    image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    reviewsCount: 84,
    features: [
      "Super breathable, lightweight, yet opaque elite Nidah drape",
      "Features beautiful floral geometric border embroidery",
      "Includes premium matching chiffon headscarf (hijab) free",
      "Stitched precisely to customer height preferences"
    ],
    status: 'active',
    salesCount: 79,
    stock: 6
  },
  {
    id: "hamp-05",
    name: "The Royal Kashmir Mubarak Holiday Celebration Hamper",
    description: "Our signature deluxe gift basket curated with deep love and care. Built inside a stunning reusable luxury gold-sprayed wicker basket, filled with: special handpicked walnuts, almonds, organic Kashmir Saffron (Zafran) test-tube, dry fruits, a customizable ceramic mug, and vanilla soy wax candles wrapper.",
    category: "Hampers",
    price: 4999,
    salePrice: 2499,
    image: "https://images.unsplash.com/photo-1513201099795-a634c3dec353?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1513201099795-a634c3dec353?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.9,
    reviewsCount: 156,
    features: [
      "Reusable heavy-duty willow wicker basket frame",
      "Features premium grade-A nuts and 1g certified Kashmiri Saffron",
      "Wrapped in crystal clear gift cellophane sheets & satin bows",
      "Perfect heartwarming present for birthdays, Eid & wedding greetings"
    ],
    status: 'active',
    salesCount: 182,
    stock: 5
  },
  {
    id: "hamp-06",
    name: "Vertical HD Moving Video Invitation (Digital)",
    description: "Elegant royal-themed vertical mp4 video invite tailored with premium motion dynamics, beautiful floral watercolor slides, relaxing instrumental background melody, and custom animated text highlighting your event date and venue.",
    category: "Invitation Videos",
    price: 999,
    salePrice: 499,
    image: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.9,
    reviewsCount: 110,
    features: [
      "Vertical 1080x1920 high definition aspect ratio for WhatsApp Status",
      "Custom names, timeline, RSVP info & location QR",
      "Turnaround delivery in less than 48 hours via Email/WhatsApp",
      "Unlimited revisions for text corrections directly of Tasdiqa"
    ],
    status: 'active',
    salesCount: 125,
    stock: 50
  }
];

const Product = require('../models/Product');

// Common spelling corrections for electronics
const spellingCorrections = {
  'ifone': 'iphone',
  'iphon': 'iphone',
  'ipone': 'iphone',
  'samsang': 'samsung',
  'samsnug': 'samsung',
  'redmii': 'redmi',
  'oneplus': 'oneplus',
  'realmy': 'realme',
  'opoo': 'oppo',
  'vivo': 'vivo',
  'loptop': 'laptop',
  'laptp': 'laptop',
  'hedphone': 'headphone',
  'headfone': 'headphone',
  'earphon': 'earphone',
  'chargr': 'charger',
  'cablle': 'cable'
};

// Hinglish to English mappings
const hinglishMappings = {
  'sastha': 'cheap',
  'sasta': 'cheap',
  'mehnga': 'expensive',
  'accha': 'good',
  'acha': 'good',
  'naya': 'new',
  'latest': 'latest',
  'purana': 'old',
  'bada': 'big',
  'chota': 'small',
  'rupees': 'price',
  'rupaye': 'price',
  'wala': '',
  'ki': '',
  'ka': ''
};

// Normalize query - fix spelling and hinglish
const normalizeQuery = (query) => {
  let normalized = query.toLowerCase().trim();
  const words = normalized.split(/\s+/);

  const normalizedWords = words.map(word => {
    // Check spelling corrections
    if (spellingCorrections[word]) {
      return spellingCorrections[word];
    }
    // Check hinglish mappings
    if (hinglishMappings[word]) {
      return hinglishMappings[word];
    }
    return word;
  }).filter(word => word !== '');

  return {
    normalizedQuery: normalizedWords.join(' '),
    originalWords: words,
    hasCheapIntent: words.some(w => ['sastha', 'sasta', 'cheap', 'budget'].includes(w)),
    hasExpensiveIntent: words.some(w => ['mehnga', 'expensive', 'premium'].includes(w)),
    hasLatestIntent: words.some(w => ['naya', 'latest', 'new'].includes(w)),
    priceLimit: extractPriceLimit(normalized)
  };
};

// Extract price limit from query like "50k rupees" or "under 20000"
const extractPriceLimit = (query) => {
  const patterns = [
    /(\d+)k\s*(rupees|rs|rupaye)?/i,
    /under\s*(\d+)/i,
    /below\s*(\d+)/i,
    /(\d+)\s*(rupees|rs|rupaye)/i
  ];

  for (const pattern of patterns) {
    const match = query.match(pattern);
    if (match) {
      let price = parseInt(match[1]);
      if (query.includes('k')) price *= 1000;
      return price;
    }
  }
  return null;
};

// Calculate ranking score for a product
const calculateScore = (product, queryInfo, textScore) => {
  let score = 0;

  // Text relevance score (0-10 points)
  score += Math.min(textScore * 2, 10);

  // Rating score (0-10 points)
  score += (product.rating / 5) * 10;

  // Popularity score based on units sold (0-10 points)
  const maxSold = 10000;
  score += Math.min(product.unitsSold / maxSold, 1) * 10;

  // Stock availability (0-5 points)
  if (product.stock > 0) {
    score += 5;
  }

  // Discount percentage (0-5 points)
  const discount = ((product.mrp - product.price) / product.mrp) * 100;
  score += Math.min(discount / 20, 1) * 5;

  // Low return rate bonus (0-5 points)
  score += (1 - Math.min(product.returnRate / 100, 1)) * 5;

  // Low complaint bonus (0-5 points)
  const maxComplaints = 100;
  score += (1 - Math.min(product.complaintCount / maxComplaints, 1)) * 5;

  // Handle price intent
  if (queryInfo.hasCheapIntent) {
    // Boost cheaper products
    const maxPrice = 200000;
    score += (1 - Math.min(product.price / maxPrice, 1)) * 15;
  }

  if (queryInfo.hasExpensiveIntent) {
    // Boost expensive/premium products
    const maxPrice = 200000;
    score += Math.min(product.price / maxPrice, 1) * 10;
  }

  // Price limit filter bonus
  if (queryInfo.priceLimit && product.price <= queryInfo.priceLimit) {
    score += 10;
  }

  return score;
};

// Store a new product
exports.createProduct = async (req, res) => {
  try {
    const { title, description, rating, stock, price, mrp, currency, category, brand, unitsSold, returnRate, complaintCount, reviewCount } = req.body;

    const productId = await Product.getNextProductId();

    const product = new Product({
      productId,
      title,
      description,
      rating: rating || 0,
      stock: stock || 0,
      price,
      mrp,
      currency: currency || 'Rupee',
      category: category || 'electronics',
      brand: brand || '',
      unitsSold: unitsSold || 0,
      returnRate: returnRate || 0,
      complaintCount: complaintCount || 0,
      reviewCount: reviewCount || 0
    });

    await product.save();

    res.status(201).json({ productId: product.productId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Update product metadata
exports.updateMetadata = async (req, res) => {
  try {
    const { productId, Metadata } = req.body;

    const product = await Product.findOne({ productId });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Update metadata
    for (const [key, value] of Object.entries(Metadata)) {
      product.metadata.set(key, value);
    }

    await product.save();

    // Convert metadata Map to object for response
    const metadataObj = {};
    product.metadata.forEach((value, key) => {
      metadataObj[key] = value;
    });

    res.json({
      productId: product.productId,
      Metadata: metadataObj
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Search products with ranking
exports.searchProducts = async (req, res) => {
  try {
    const query = req.query.query || '';
    const limit = parseInt(req.query.limit) || 20;

    if (!query.trim()) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    const queryInfo = normalizeQuery(query);

    // Build search query
    let searchQuery = {};
    let products = [];

    // Try text search first
    try {
      products = await Product.find(
        { $text: { $search: queryInfo.normalizedQuery } },
        { score: { $meta: 'textScore' } }
      ).limit(100);
    } catch (e) {
      // Fallback to regex search if text search fails
      products = [];
    }

    // If no results, try regex search
    if (products.length === 0) {
      const searchTerms = queryInfo.normalizedQuery.split(/\s+/).filter(t => t.length > 2);
      if (searchTerms.length > 0) {
        const regexPattern = searchTerms.map(t => `(?=.*${t})`).join('');
        products = await Product.find({
          $or: [
            { title: { $regex: regexPattern, $options: 'i' } },
            { description: { $regex: regexPattern, $options: 'i' } },
            { brand: { $regex: regexPattern, $options: 'i' } }
          ]
        }).limit(100);
      }
    }

    // Apply price filter if specified
    if (queryInfo.priceLimit) {
      products = products.filter(p => p.price <= queryInfo.priceLimit);
    }

    // Calculate scores and rank
    const rankedProducts = products.map(product => {
      const textScore = product._doc.score || 1;
      const rankScore = calculateScore(product, queryInfo, textScore);
      return {
        product,
        rankScore
      };
    });

    // Sort by rank score descending
    rankedProducts.sort((a, b) => b.rankScore - a.rankScore);

    // Format response
    const response = rankedProducts.slice(0, limit).map(({ product }) => {
      const metadataObj = {};
      if (product.metadata) {
        product.metadata.forEach((value, key) => {
          metadataObj[key] = value;
        });
      }

      return {
        productId: product.productId,
        title: product.title,
        description: product.description,
        mrp: product.mrp,
        Sellingprice: product.price,
        Metadata: metadataObj,
        stock: product.stock,
        rating: product.rating
      };
    });

    res.json({ data: response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

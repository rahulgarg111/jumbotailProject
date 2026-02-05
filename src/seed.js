require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const connectDB = async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/jumbotail');
  console.log('MongoDB Connected for seeding');
};

// Product templates
const productTemplates = {
  phones: {
    brands: ['Apple', 'Samsung', 'OnePlus', 'Xiaomi', 'Realme', 'Oppo', 'Vivo', 'Motorola', 'Google', 'Nothing'],
    models: {
      'Apple': ['iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16', 'iPhone 15 Pro Max', 'iPhone 15 Pro', 'iPhone 15', 'iPhone 14', 'iPhone 13', 'iPhone SE'],
      'Samsung': ['Galaxy S24 Ultra', 'Galaxy S24+', 'Galaxy S24', 'Galaxy S23 Ultra', 'Galaxy Z Fold 5', 'Galaxy Z Flip 5', 'Galaxy A54', 'Galaxy A34', 'Galaxy M54'],
      'OnePlus': ['OnePlus 12', 'OnePlus 12R', 'OnePlus Nord 4', 'OnePlus Nord CE 4', 'OnePlus 11', 'OnePlus Open'],
      'Xiaomi': ['Xiaomi 14 Ultra', 'Xiaomi 14', 'Redmi Note 13 Pro+', 'Redmi Note 13 Pro', 'Redmi Note 13', 'Poco X6 Pro', 'Poco F6'],
      'Realme': ['Realme GT 5 Pro', 'Realme 12 Pro+', 'Realme 12 Pro', 'Realme Narzo 70', 'Realme C67'],
      'Oppo': ['Oppo Find X7 Ultra', 'Oppo Reno 11 Pro', 'Oppo Reno 11', 'Oppo A79', 'Oppo F25 Pro'],
      'Vivo': ['Vivo X100 Pro', 'Vivo X100', 'Vivo V30 Pro', 'Vivo V30', 'Vivo Y100'],
      'Motorola': ['Moto Edge 50 Pro', 'Moto G84', 'Moto G54', 'Moto Razr 40 Ultra'],
      'Google': ['Pixel 8 Pro', 'Pixel 8', 'Pixel 8a', 'Pixel 7a'],
      'Nothing': ['Nothing Phone 2a', 'Nothing Phone 2', 'Nothing Phone 1']
    },
    colors: ['Black', 'White', 'Blue', 'Red', 'Green', 'Purple', 'Gold', 'Silver', 'Titanium'],
    storage: ['64GB', '128GB', '256GB', '512GB', '1TB'],
    ram: ['4GB', '6GB', '8GB', '12GB', '16GB']
  },
  laptops: {
    brands: ['Apple', 'Dell', 'HP', 'Lenovo', 'Asus', 'Acer', 'MSI'],
    types: ['Gaming Laptop', 'Business Laptop', 'Ultrabook', 'Workstation'],
    processors: ['Intel Core i5', 'Intel Core i7', 'Intel Core i9', 'AMD Ryzen 5', 'AMD Ryzen 7', 'Apple M3', 'Apple M3 Pro'],
    ram: ['8GB', '16GB', '32GB', '64GB'],
    storage: ['256GB SSD', '512GB SSD', '1TB SSD', '2TB SSD']
  },
  headphones: {
    brands: ['Sony', 'Bose', 'Apple', 'JBL', 'Sennheiser', 'boAt', 'Noise', 'Skullcandy'],
    types: ['Over-Ear', 'On-Ear', 'In-Ear', 'True Wireless', 'Neckband'],
    features: ['Active Noise Cancellation', 'Wireless', 'Gaming', 'Sports', 'Bass Boost']
  },
  accessories: {
    types: ['Phone Case', 'Screen Protector', 'Charger', 'Cable', 'Power Bank', 'Phone Stand', 'Car Mount'],
    compatibility: ['iPhone', 'Samsung', 'Universal', 'Type-C', 'Lightning']
  }
};

const generateProducts = () => {
  const products = [];
  let productId = 1;

  // Generate phones (400 products)
  for (const brand of productTemplates.phones.brands) {
    const models = productTemplates.phones.models[brand] || [];
    for (const model of models) {
      for (const color of productTemplates.phones.colors.slice(0, 3)) {
        for (const storage of productTemplates.phones.storage.slice(0, 3)) {
          const basePrice = getBasePrice(brand, model);
          const storageMultiplier = productTemplates.phones.storage.indexOf(storage) * 5000;
          const price = basePrice + storageMultiplier;
          const mrp = Math.round(price * 1.1);

          products.push({
            productId: productId++,
            title: `${model} ${storage} ${color}`,
            description: `${brand} ${model} smartphone with ${storage} storage in ${color} color. Features stunning display, powerful processor, and advanced camera system.`,
            category: 'phones',
            brand: brand,
            rating: (3.5 + Math.random() * 1.5).toFixed(1),
            reviewCount: Math.floor(Math.random() * 5000) + 100,
            stock: Math.floor(Math.random() * 500),
            price: price,
            mrp: mrp,
            currency: 'Rupee',
            unitsSold: Math.floor(Math.random() * 10000),
            returnRate: (Math.random() * 5).toFixed(1),
            complaintCount: Math.floor(Math.random() * 50),
            metadata: {
              storage: storage,
              ram: productTemplates.phones.ram[Math.floor(Math.random() * productTemplates.phones.ram.length)],
              color: color,
              screenSize: '6.1 inches',
              battery: '4000mAh'
            }
          });
        }
      }
    }
  }

  // Generate laptops (200 products)
  for (const brand of productTemplates.laptops.brands) {
    for (const type of productTemplates.laptops.types) {
      for (const processor of productTemplates.laptops.processors.slice(0, 3)) {
        for (const ram of productTemplates.laptops.ram.slice(0, 2)) {
          const basePrice = getLaptopPrice(brand, type, processor);
          const price = basePrice + (productTemplates.laptops.ram.indexOf(ram) * 10000);
          const mrp = Math.round(price * 1.12);

          products.push({
            productId: productId++,
            title: `${brand} ${type} ${processor} ${ram} RAM`,
            description: `${brand} ${type} powered by ${processor} with ${ram} RAM. Perfect for ${type.includes('Gaming') ? 'gaming and content creation' : 'productivity and everyday use'}.`,
            category: 'laptops',
            brand: brand,
            rating: (3.8 + Math.random() * 1.2).toFixed(1),
            reviewCount: Math.floor(Math.random() * 2000) + 50,
            stock: Math.floor(Math.random() * 100),
            price: price,
            mrp: mrp,
            currency: 'Rupee',
            unitsSold: Math.floor(Math.random() * 3000),
            returnRate: (Math.random() * 3).toFixed(1),
            complaintCount: Math.floor(Math.random() * 30),
            metadata: {
              processor: processor,
              ram: ram,
              storage: productTemplates.laptops.storage[Math.floor(Math.random() * productTemplates.laptops.storage.length)],
              screenSize: '15.6 inches',
              graphics: type.includes('Gaming') ? 'NVIDIA RTX 4060' : 'Integrated'
            }
          });
        }
      }
    }
  }

  // Generate headphones (200 products)
  for (const brand of productTemplates.headphones.brands) {
    for (const type of productTemplates.headphones.types) {
      for (const feature of productTemplates.headphones.features) {
        const price = getHeadphonePrice(brand, type, feature);
        const mrp = Math.round(price * 1.15);

        products.push({
          productId: productId++,
          title: `${brand} ${type} ${feature} Headphones`,
          description: `${brand} ${type} headphones with ${feature}. Premium sound quality with comfortable design for extended listening sessions.`,
          category: 'headphones',
          brand: brand,
          rating: (3.5 + Math.random() * 1.5).toFixed(1),
          reviewCount: Math.floor(Math.random() * 3000) + 100,
          stock: Math.floor(Math.random() * 300),
          price: price,
          mrp: mrp,
          currency: 'Rupee',
          unitsSold: Math.floor(Math.random() * 8000),
          returnRate: (Math.random() * 4).toFixed(1),
          complaintCount: Math.floor(Math.random() * 20),
          metadata: {
            type: type,
            feature: feature,
            connectivity: feature.includes('Wireless') || type.includes('Wireless') ? 'Bluetooth 5.0' : 'Wired 3.5mm',
            batteryLife: type.includes('Wireless') || feature.includes('Wireless') ? '30 hours' : 'N/A'
          }
        });
      }
    }
  }

  // Generate accessories (300 products)
  for (const type of productTemplates.accessories.types) {
    for (const compatibility of productTemplates.accessories.compatibility) {
      const colors = ['Black', 'White', 'Blue', 'Clear', 'Red'];
      for (const color of colors) {
        const price = getAccessoryPrice(type);
        const mrp = Math.round(price * 1.2);

        products.push({
          productId: productId++,
          title: `${compatibility} ${type} ${color}`,
          description: `High quality ${type.toLowerCase()} compatible with ${compatibility} devices. ${color} color variant with premium build quality.`,
          category: 'accessories',
          brand: 'Generic',
          rating: (3.2 + Math.random() * 1.8).toFixed(1),
          reviewCount: Math.floor(Math.random() * 1000) + 50,
          stock: Math.floor(Math.random() * 1000),
          price: price,
          mrp: mrp,
          currency: 'Rupee',
          unitsSold: Math.floor(Math.random() * 15000),
          returnRate: (Math.random() * 8).toFixed(1),
          complaintCount: Math.floor(Math.random() * 40),
          metadata: {
            type: type,
            compatibility: compatibility,
            color: color,
            material: type.includes('Case') ? 'TPU/Polycarbonate' : 'Premium Quality'
          }
        });
      }
    }
  }

  return products;
};

const getBasePrice = (brand, model) => {
  const priceRanges = {
    'Apple': { min: 45000, max: 180000 },
    'Samsung': { min: 15000, max: 150000 },
    'OnePlus': { min: 20000, max: 80000 },
    'Google': { min: 40000, max: 110000 },
    'Xiaomi': { min: 10000, max: 60000 },
    'Realme': { min: 8000, max: 40000 },
    'Oppo': { min: 15000, max: 70000 },
    'Vivo': { min: 12000, max: 80000 },
    'Motorola': { min: 10000, max: 50000 },
    'Nothing': { min: 25000, max: 50000 }
  };

  const range = priceRanges[brand] || { min: 10000, max: 50000 };

  // Adjust based on model tier (Pro/Ultra/Max = higher price)
  let multiplier = 1;
  if (model.includes('Pro Max') || model.includes('Ultra')) multiplier = 1.4;
  else if (model.includes('Pro') || model.includes('+')) multiplier = 1.2;
  else if (model.includes('SE') || model.includes('a')) multiplier = 0.6;

  const basePrice = range.min + Math.random() * (range.max - range.min) * 0.5;
  return Math.round(basePrice * multiplier);
};

const getLaptopPrice = (brand, type, processor) => {
  let base = 45000;
  if (brand === 'Apple') base = 100000;
  else if (brand === 'MSI') base = 80000;
  else if (brand === 'Dell' || brand === 'HP') base = 55000;

  if (type.includes('Gaming')) base *= 1.5;
  if (type.includes('Workstation')) base *= 1.3;
  if (processor.includes('i9') || processor.includes('M3 Pro')) base *= 1.4;
  if (processor.includes('i7') || processor.includes('Ryzen 7')) base *= 1.2;

  return Math.round(base + Math.random() * 30000);
};

const getHeadphonePrice = (brand, type, feature) => {
  let base = 1500;
  if (brand === 'Sony' || brand === 'Bose' || brand === 'Sennheiser') base = 8000;
  else if (brand === 'Apple') base = 15000;
  else if (brand === 'JBL') base = 3000;

  if (feature.includes('Noise Cancellation')) base *= 1.5;
  if (type.includes('Over-Ear')) base *= 1.3;
  if (type.includes('True Wireless')) base *= 1.2;

  return Math.round(base + Math.random() * 5000);
};

const getAccessoryPrice = (type) => {
  const prices = {
    'Phone Case': 200 + Math.random() * 1500,
    'Screen Protector': 100 + Math.random() * 500,
    'Charger': 300 + Math.random() * 2000,
    'Cable': 100 + Math.random() * 800,
    'Power Bank': 800 + Math.random() * 3000,
    'Phone Stand': 200 + Math.random() * 1000,
    'Car Mount': 300 + Math.random() * 1500
  };
  return Math.round(prices[type] || 500);
};

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products');

    // Generate and insert products
    const products = generateProducts();
    console.log(`Generated ${products.length} products`);

    // Insert in batches
    const batchSize = 100;
    for (let i = 0; i < products.length; i += batchSize) {
      const batch = products.slice(i, i + batchSize);
      await Product.insertMany(batch);
      console.log(`Inserted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(products.length / batchSize)}`);
    }

    console.log('Seeding completed successfully!');
    console.log(`Total products: ${products.length}`);

    // Create text index
    await Product.collection.createIndex({ title: 'text', description: 'text', brand: 'text' });
    console.log('Text index created');

    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();

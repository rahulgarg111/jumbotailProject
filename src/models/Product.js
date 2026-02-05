const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  productId: {
    type: Number,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: true,
    index: 'text'
  },
  description: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'electronics'
  },
  brand: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  stock: {
    type: Number,
    default: 0
  },
  price: {
    type: Number,
    required: true
  },
  mrp: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'Rupee'
  },
  unitsSold: {
    type: Number,
    default: 0
  },
  returnRate: {
    type: Number,
    default: 0
  },
  complaintCount: {
    type: Number,
    default: 0
  },
  metadata: {
    type: Map,
    of: String,
    default: {}
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create text index for search
productSchema.index({ title: 'text', description: 'text', brand: 'text' });

// Auto-increment productId
productSchema.statics.getNextProductId = async function() {
  const lastProduct = await this.findOne().sort({ productId: -1 });
  return lastProduct ? lastProduct.productId + 1 : 1;
};

module.exports = mongoose.model('Product', productSchema);

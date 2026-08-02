const mongoose = require('mongoose');

const productSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    subCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'SubCategory' },
    extraSubCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'ExtraSubCategory' },
    name: { type: String, required: true, trim: true },
    brand: { type: String, trim: true, default: '' },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    sku: { type: String, required: true, unique: true, trim: true },
    description: { type: String, trim: true, default: '' },
    images: [{ type: String }],
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true }
);

productSchema.virtual('finalPrice').get(function () {
  return +(this.price - (this.price * this.discount) / 100).toFixed(2);
});

productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);

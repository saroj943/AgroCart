import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    description: {
        type: String,
        default: ''
    },
    category: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        default: 'Our Store'
    },
    oldPrice: {
        type: Number,
        default: null, 
        min: 0
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    imageUrl: {
        type: String,
        required: true
    },
    rating: {
        type: Number,
        default: 4.5,
        min: 0,
        max: 5
    },
    isPopular: {
        type: Boolean,
        default: false
    },
    tags: {
        type: [String],
        default: [],
        validate: {
            validator: function(tags) {
                const allowedTags = ['top-selling', 'trending', 'recently-added', 'top-rated', 'popular', 'daily-best'];
                return tags.every(tag => allowedTags.includes(tag));
            },
            message: props => `${props.value} contains invalid tags. Allowed tags: top-selling, trending, recently-added, top-rated, popular, daily-best`
        }
    },
    salesCount: {
        type: Number,
        default: 0,
        min: 0
    },
    stock: {
        type: Number,
        default: 100,
        min: 0
    },
    minStockLevel: {
        type: Number,
        default: 10
    },
    reservedStock: {
        type: Number,
        default: 0
    },
    soldCount: {
        type: Number,
        default: 0
    },
    lastRestocked: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['active', 'inactive', 'out-of-stock'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Create index for better query performance on tags
productSchema.index({ tags: 1 });
productSchema.index({ salesCount: -1 });
productSchema.index({ rating: -1 });
productSchema.index({ createdAt: -1 });
productSchema.index({ stock: 1 });

// Middleware to update status based on stock
productSchema.pre('save', function(next) {
    if (this.stock <= 0) {
        this.status = 'out-of-stock';
    } else if (this.stock <= this.minStockLevel) {
        this.status = 'active';
    } else {
        this.status = 'active';
    }
    next();
});

export const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
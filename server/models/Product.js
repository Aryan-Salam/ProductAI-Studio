const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productName: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      maxlength: 150,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: 100,
    },

    features: {
      type: [String],
      required: [true, "At least one feature is required"],
      validate: {
        validator: (features) => features.length > 0,
        message: "At least one feature is required",
      },
    },

    price: {
      type: Number,
      required: [true, "Price is required"],
      min: 0,
    },

    targetAudience: {
      type: String,
      required: [true, "Target audience is required"],
      trim: true,
      maxlength: 200,
    },

    tone: {
      type: String,
      default: "Professional",
      enum: [
        "Professional",
        "Casual",
        "Luxury",
        "Persuasive",
        "Creative",
        "Minimal",
      ],
    },

    /* =========================
       AI GENERATED CONTENT
    ========================= */

    shortDescription: {
      type: String,
      default: "",
    },

    detailedDescription: {
      type: String,
      default: "",
    },

    seoKeywords: {
      type: [String],
      default: [],
    },

    /* =========================
       PRODUCT MEDIA
    ========================= */

    productImage: {
      type: String,
      default: "",
    },

    productVideo: {
      type: String,
      default: "",
    },

    /* =========================
       MARKETPLACE LINKS
    ========================= */

    amazonLink: {
      type: String,
      default: "",
    },

    flipkartLink: {
      type: String,
      default: "",
    },

    /* =========================
       PRODUCT SEARCH DATA
    ========================= */

    source: {
      type: String,
      default: "manual",
    },

    sourceProductId: {
      type: String,
      default: "",
    },

    brand: {
      type: String,
      default: "",
    },

    rating: {
      type: Number,
      default: 0,
    },

    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Product", productSchema);

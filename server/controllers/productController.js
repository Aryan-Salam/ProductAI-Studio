const Product = require("../models/Product");
const { generateProductContent } = require("../services/aiService");

/* =========================================================
   HELPERS
========================================================= */

const normalizeFeatures = (features) => {
  if (Array.isArray(features)) {
    return features.map((feature) => String(feature).trim()).filter(Boolean);
  }

  if (typeof features === "string") {
    return features
      .split(",")
      .map((feature) => feature.trim())
      .filter(Boolean);
  }

  return [];
};

const validateProductInput = ({
  productName,
  category,
  features,
  price,
  targetAudience,
}) => {
  if (!productName?.trim()) {
    return "Product name is required";
  }

  if (!category?.trim()) {
    return "Category is required";
  }

  if (!features || features.length === 0) {
    return "At least one feature is required";
  }

  if (price === undefined || price === null || price === "") {
    return "Price is required";
  }

  if (Number(price) < 0) {
    return "Price cannot be negative";
  }

  if (!targetAudience?.trim()) {
    return "Target audience is required";
  }

  return null;
};

/* =========================================================
   GENERATE PRODUCT CONTENT
========================================================= */

const generateProduct = async (req, res) => {
  try {
    const {
      productName,
      category,
      price,
      targetAudience,
      tone = "Professional",
      productImage = "",
      productVideo = "",
      amazonLink = "",
      flipkartLink = "",
      source = "manual",
      sourceProductId = "",
      brand = "",
      rating = 0,
      reviewCount = 0,
    } = req.body;

    const features = normalizeFeatures(req.body.features);

    const validationError = validateProductInput({
      productName,
      category,
      features,
      price,
      targetAudience,
    });

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const aiContent = await generateProductContent({
      productName: productName.trim(),
      category: category.trim(),
      features,
      price: Number(price),
      targetAudience: targetAudience.trim(),
      tone,
    });

    const product = await Product.create({
      productName: productName.trim(),
      category: category.trim(),
      features,
      price: Number(price),
      targetAudience: targetAudience.trim(),
      tone,

      shortDescription: aiContent.shortDescription,
      detailedDescription: aiContent.detailedDescription,
      seoKeywords: aiContent.seoKeywords,

      productImage,
      productVideo,

      amazonLink,
      flipkartLink,

      source,
      sourceProductId,
      brand,
      rating: Number(rating) || 0,
      reviewCount: Number(reviewCount) || 0,
    });

    return res.status(201).json({
      success: true,
      message: "Product content generated successfully",
      product,
    });
  } catch (error) {
    console.error("Generate product error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate product content",
    });
  }
};

/* =========================================================
   SEARCH PRODUCTS
========================================================= */

const searchProducts = async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const products = await Product.find({
      $or: [
        {
          productName: {
            $regex: query,
            $options: "i",
          },
        },
        {
          brand: {
            $regex: query,
            $options: "i",
          },
        },
        {
          category: {
            $regex: query,
            $options: "i",
          },
        },
      ],
    })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Search products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search products",
    });
  }
};

/* =========================================================
   GET ALL PRODUCTS
========================================================= */

const getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    console.error("Get products error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch products",
    });
  }
};

/* =========================================================
   GET PRODUCT BY ID
========================================================= */

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Get product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch product",
    });
  }
};

/* =========================================================
   UPDATE PRODUCT
========================================================= */

const updateProduct = async (req, res) => {
  try {
    const allowedUpdates = {
      productName: req.body.productName,
      category: req.body.category,
      features: req.body.features,
      price: req.body.price,
      targetAudience: req.body.targetAudience,
      tone: req.body.tone,

      shortDescription: req.body.shortDescription,
      detailedDescription: req.body.detailedDescription,
      seoKeywords: req.body.seoKeywords,

      productImage: req.body.productImage,
      productVideo: req.body.productVideo,

      amazonLink: req.body.amazonLink,
      flipkartLink: req.body.flipkartLink,

      source: req.body.source,
      sourceProductId: req.body.sourceProductId,
      brand: req.body.brand,
      rating: req.body.rating,
      reviewCount: req.body.reviewCount,
    };

    Object.keys(allowedUpdates).forEach((key) => {
      if (allowedUpdates[key] === undefined) {
        delete allowedUpdates[key];
      }
    });

    if (allowedUpdates.features) {
      allowedUpdates.features = normalizeFeatures(allowedUpdates.features);
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      allowedUpdates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product,
    });
  } catch (error) {
    console.error("Update product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update product",
    });
  }
};

/* =========================================================
   DELETE PRODUCT
========================================================= */

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error("Delete product error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete product",
    });
  }
};

/* =========================================================
   EXPORTS
========================================================= */

module.exports = {
  generateProduct,
  searchProducts,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};

import { generateProduct } from "./services/api";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  History,
  LayoutDashboard,
  Settings,
  Menu,
  X,
  ArrowUpRight,
  WandSparkles,
  FileText,
  ChevronDown,
  Plus,
  Trash2,
  IndianRupee,
  Tag,
  Users,
  Layers3,
  Check,
  AlertCircle,
} from "lucide-react";

const categories = [
  "Electronics",
  "Fashion",
  "Beauty",
  "Home & Kitchen",
  "Sports & Fitness",
  "Accessories",
  "Travel",
  "Grocery",
  "Stationery",
  "Other",
];

const tones = [
  {
    name: "Professional",
    description: "Clean & trustworthy",
  },
  {
    name: "Creative",
    description: "Fresh & engaging",
  },
  {
    name: "Luxury",
    description: "Premium & elegant",
  },
  {
    name: "Casual",
    description: "Friendly & natural",
  },
];

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activePage, setActivePage] = useState("generator");
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState({
    autoSave: true,
    openKeywordsInNewTab: true,
  });

  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("");
  const [features, setFeatures] = useState([""]);
  const [price, setPrice] = useState("");
  const [targetAudience, setTargetAudience] = useState("");
  const [tone, setTone] = useState("Professional");

  const [errors, setErrors] = useState({});
  const [generatedContent, setGeneratedContent] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");

  const addFeature = () => {
    setFeatures((current) => [...current, ""]);
  };

  const removeFeature = (index) => {
    if (features.length === 1) return;

    setFeatures((current) =>
      current.filter((_, featureIndex) => featureIndex !== index),
    );
  };

  const updateFeature = (index, value) => {
    setFeatures((current) =>
      current.map((feature, featureIndex) =>
        featureIndex === index ? value : feature,
      ),
    );
  };

  const validateForm = () => {
    const newErrors = {};

    if (!productName.trim()) {
      newErrors.productName = "Product name is required";
    }

    if (!category) {
      newErrors.category = "Please select a category";
    }

    const validFeatures = features.filter((feature) => feature.trim());

    if (validFeatures.length === 0) {
      newErrors.features = "Add at least one product feature";
    }

    if (!price || Number(price) < 0) {
      newErrors.price = "Enter a valid price";
    }

    if (!targetAudience.trim()) {
      newErrors.targetAudience = "Target audience is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleGenerate = async () => {
    if (!validateForm()) {
      return;
    }

    setIsGenerating(true);
    setGenerationError("");
    setGeneratedContent(null);

    try {
      const productData = {
        productName: productName.trim(),
        category,
        features: features.map((feature) => feature.trim()).filter(Boolean),
        price: Number(price),
        targetAudience: targetAudience.trim(),
        tone,
      };

      const response = await generateProduct(productData);

      if (!response.success) {
        throw new Error(response.message || "Failed to generate content");
      }

      setGeneratedContent(response.product);

      if (settings.autoSave) {
        await loadHistory();
      }
    } catch (error) {
      console.error("Generation error:", error);

      setGenerationError(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong while generating content.",
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const clearForm = () => {
    setProductName("");
    setCategory("");
    setFeatures([""]);
    setPrice("");
    setTargetAudience("");
    setTone("Professional");
    setErrors({});
    setGeneratedContent(null);
    setGenerationError("");
  };

  const loadHistory = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products");
      const data = await response.json();

      if (data.success) {
        setHistory(data.products || []);
      }
    } catch (error) {
      console.error("History load error:", error);
    }
  };

  const handleHistoryPage = async () => {
    setActivePage("history");
    await loadHistory();
    setSidebarOpen(false);
  };

  const handleGeneratorPage = () => {
    setActivePage("generator");
    setSidebarOpen(false);
  };

  const handleSettingsPage = () => {
    setActivePage("settings");
    setSidebarOpen(false);
  };

  const openHistoryProduct = (product) => {
    setProductName(product.productName || "");
    setCategory(product.category || "");
    setFeatures(product.features?.length ? product.features : [""]);
    setPrice(product.price ?? "");
    setTargetAudience(product.targetAudience || "");
    setTone(product.tone || "Professional");
    setGeneratedContent(product);
    setActivePage("generator");
  };

  const deleteHistoryProduct = async (id) => {
    try {
      const response = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to delete product");
      }

      setHistory((current) => current.filter((product) => product._id !== id));
    } catch (error) {
      console.error("Delete history error:", error);
      alert(error.message || "Failed to delete product");
    }
  };

  const saveSetting = (key, value) => {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));
  };

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <Sparkles size={20} />
          </div>

          <div className="brand-text">
            <h1>ProductAI</h1>
            <span>Studio</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-title">WORKSPACE</div>

        <nav className="sidebar-nav">
          <button
            className={`nav-item ${activePage === "generator" ? "active" : ""}`}
            onClick={handleGeneratorPage}
          >
            <LayoutDashboard size={18} />
            <span>Generator</span>
          </button>

          <button
            className={`nav-item ${activePage === "history" ? "active" : ""}`}
            onClick={handleHistoryPage}
          >
            <History size={18} />
            <span>History</span>
          </button>

          <button
            className={`nav-item ${activePage === "settings" ? "active" : ""}`}
            onClick={handleSettingsPage}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>
        </nav>

        <div className="sidebar-spacer" />

        <div className="ai-status">
          <div className="status-icon">
            <Sparkles size={15} />
          </div>

          <div>
            <strong>AI Engine</strong>
            <span>Ready to create</span>
          </div>

          <span className="status-dot" />
        </div>

        <div className="sidebar-footer">
          ProductAI Studio
          <span>v1.0</span>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                AI PRODUCT STUDIO
              </div>

              <h2>Product Description Generator</h2>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="ai-badge">
              <span className="live-dot" />
              AI Powered
            </div>

            <div className="avatar">A</div>
          </div>
        </header>

        {activePage === "history" ? (
          <motion.section
            className="page-panel history-page"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="panel-header">
              <div>
                <div className="step-label">
                  <span>H</span>
                  PRODUCT HISTORY
                </div>
                <h3>Your generated products</h3>
                <p>Open or delete products saved in MongoDB.</p>
              </div>

              <button
                type="button"
                className="clear-button"
                onClick={loadHistory}
              >
                Refresh
              </button>
            </div>

            <div className="history-list">
              {history.length === 0 ? (
                <div className="history-empty">
                  <History size={28} />
                  <h4>No saved products yet</h4>
                  <p>
                    Generate a product from the Generator and it will appear
                    here.
                  </p>
                </div>
              ) : (
                history.map((product) => (
                  <div className="history-item" key={product._id}>
                    <div className="history-item-main">
                      <span className="history-category">
                        {product.category}
                      </span>
                      <h4>{product.productName}</h4>
                      <p>
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                        {" · "}
                        {product.tone || "Professional"}
                      </p>
                    </div>

                    <div className="history-actions">
                      <button
                        type="button"
                        className="history-open"
                        onClick={() => openHistoryProduct(product)}
                      >
                        Open
                      </button>

                      <button
                        type="button"
                        className="history-delete"
                        onClick={() => deleteHistoryProduct(product._id)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.section>
        ) : activePage === "settings" ? (
          <motion.section
            className="page-panel settings-page"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="panel-header">
              <div>
                <div className="step-label">
                  <span>S</span>
                  SETTINGS
                </div>
                <h3>ProductAI Studio settings</h3>
                <p>Control how your workspace behaves.</p>
              </div>
            </div>

            <div className="settings-list">
              <label className="setting-row">
                <div>
                  <strong>Auto-save generated products</strong>
                  <span>Keep generated content in MongoDB automatically.</span>
                </div>

                <input
                  type="checkbox"
                  checked={settings.autoSave}
                  onChange={(event) =>
                    saveSetting("autoSave", event.target.checked)
                  }
                />
              </label>

              <label className="setting-row">
                <div>
                  <strong>Open SEO searches in a new tab</strong>
                  <span>
                    Keep ProductAI Studio open while checking a keyword.
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={settings.openKeywordsInNewTab}
                  onChange={(event) =>
                    saveSetting("openKeywordsInNewTab", event.target.checked)
                  }
                />
              </label>
            </div>
          </motion.section>
        ) : (
          <>
            {/* HERO */}
            <motion.section
              className="hero"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="hero-grid" />
              <div className="hero-orb hero-orb-one" />
              <div className="hero-orb hero-orb-two" />

              <div className="hero-content">
                <div className="hero-pill">
                  <WandSparkles size={14} />
                  Create smarter. Sell better.
                </div>

                <h3>
                  Turn your product into
                  <br />
                  <span>powerful content.</span>
                </h3>

                <p>
                  Enter your product details and let AI create compelling,
                  conversion-focused content tailored to your audience.
                </p>

                <div className="hero-features">
                  <div>
                    <FileText size={14} />
                    AI Copy
                  </div>
                </div>
              </div>

              <div className="hero-decoration">
                <div className="floating-card card-one">
                  <Sparkles size={15} />
                  <span>AI Generated</span>
                </div>

                <div className="floating-card card-two">
                  <span className="mini-score">94</span>

                  <div>
                    <strong>Content Score</strong>
                    <small>Excellent</small>
                  </div>
                </div>

                <div className="hero-sparkle sparkle-one">✦</div>

                <div className="hero-sparkle sparkle-two">✦</div>
              </div>
            </motion.section>

            {/* WORKSPACE */}
            <section className="workspace">
              {/* PRODUCT FORM */}
              <motion.div
                className="panel input-panel"
                initial={{ opacity: 0, x: -18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
              >
                <div className="panel-header">
                  <div>
                    <div className="step-label">
                      <span>01</span>
                      PRODUCT INPUT
                    </div>

                    <h3>Tell us about your product</h3>

                    <p>Add your product details and let AI handle the rest.</p>
                  </div>

                  <button
                    className="clear-button"
                    onClick={clearForm}
                    type="button"
                  >
                    Clear
                  </button>
                </div>

                <div className="product-form">
                  {/* PRODUCT NAME */}
                  <div className="form-group">
                    <label>
                      <Tag size={14} />
                      Product Name
                      <span>*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="e.g. AeroSound Pro Headphones"
                      value={productName}
                      onChange={(event) => {
                        setProductName(event.target.value);

                        if (errors.productName) {
                          setErrors((current) => ({
                            ...current,
                            productName: "",
                          }));
                        }
                      }}
                    />

                    {errors.productName && (
                      <div className="field-error">
                        <AlertCircle size={13} />
                        {errors.productName}
                      </div>
                    )}
                  </div>

                  {/* CATEGORY + PRICE */}
                  <div className="form-grid-two">
                    <div className="form-group">
                      <label>
                        <Layers3 size={14} />
                        Category
                        <span>*</span>
                      </label>

                      <div className="select-wrapper">
                        <select
                          value={category}
                          onChange={(event) => {
                            setCategory(event.target.value);

                            if (errors.category) {
                              setErrors((current) => ({
                                ...current,
                                category: "",
                              }));
                            }
                          }}
                        >
                          <option value="">Select category</option>

                          {categories.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>

                        <ChevronDown size={15} />
                      </div>

                      {errors.category && (
                        <div className="field-error">
                          <AlertCircle size={13} />
                          {errors.category}
                        </div>
                      )}
                    </div>

                    <div className="form-group">
                      <label>
                        <IndianRupee size={14} />
                        Price
                        <span>*</span>
                      </label>

                      <div className="price-input">
                        <span>₹</span>

                        <input
                          type="number"
                          min="0"
                          placeholder="2,999"
                          value={price}
                          onChange={(event) => {
                            setPrice(event.target.value);

                            if (errors.price) {
                              setErrors((current) => ({
                                ...current,
                                price: "",
                              }));
                            }
                          }}
                        />
                      </div>

                      {errors.price && (
                        <div className="field-error">
                          <AlertCircle size={13} />
                          {errors.price}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FEATURES */}
                  <div className="form-group">
                    <div className="label-with-action">
                      <label>
                        <Sparkles size={14} />
                        Product Features
                        <span>*</span>
                      </label>

                      <button
                        type="button"
                        className="add-feature"
                        onClick={addFeature}
                      >
                        <Plus size={13} />
                        Add feature
                      </button>
                    </div>

                    <div className="features-list">
                      <AnimatePresence initial={false}>
                        {features.map((feature, index) => (
                          <motion.div
                            className="feature-row"
                            key={index}
                            initial={{
                              opacity: 0,
                              height: 0,
                            }}
                            animate={{
                              opacity: 1,
                              height: "auto",
                            }}
                            exit={{
                              opacity: 0,
                              height: 0,
                            }}
                          >
                            <div className="feature-number">
                              {String(index + 1).padStart(2, "0")}
                            </div>

                            <input
                              type="text"
                              placeholder={
                                index === 0
                                  ? "e.g. Active noise cancellation"
                                  : "Add another feature"
                              }
                              value={feature}
                              onChange={(event) => {
                                updateFeature(index, event.target.value);

                                if (errors.features) {
                                  setErrors((current) => ({
                                    ...current,
                                    features: "",
                                  }));
                                }
                              }}
                            />

                            <button
                              type="button"
                              className="remove-feature"
                              onClick={() => removeFeature(index)}
                              disabled={features.length === 1}
                            >
                              <Trash2 size={15} />
                            </button>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>

                    {errors.features && (
                      <div className="field-error">
                        <AlertCircle size={13} />
                        {errors.features}
                      </div>
                    )}
                  </div>

                  {/* TARGET AUDIENCE */}
                  <div className="form-group">
                    <label>
                      <Users size={14} />
                      Target Audience
                      <span>*</span>
                    </label>

                    <textarea
                      rows="3"
                      placeholder="e.g. Students, young professionals and music lovers"
                      value={targetAudience}
                      onChange={(event) => {
                        setTargetAudience(event.target.value);

                        if (errors.targetAudience) {
                          setErrors((current) => ({
                            ...current,
                            targetAudience: "",
                          }));
                        }
                      }}
                    />

                    {errors.targetAudience && (
                      <div className="field-error">
                        <AlertCircle size={13} />
                        {errors.targetAudience}
                      </div>
                    )}
                  </div>

                  {/* TONE */}
                  <div className="form-group">
                    <label>
                      <WandSparkles size={14} />
                      AI Writing Tone
                    </label>

                    <div className="tone-grid">
                      {tones.map((item) => (
                        <button
                          type="button"
                          key={item.name}
                          className={`tone-card ${
                            tone === item.name ? "tone-selected" : ""
                          }`}
                          onClick={() => setTone(item.name)}
                        >
                          <div className="tone-check">
                            {tone === item.name && <Check size={12} />}
                          </div>

                          <strong>{item.name}</strong>
                          <small>{item.description}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* GENERATE */}
                  <motion.button
                    type="button"
                    className="generate-button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={handleGenerate}
                  >
                    <span className="generate-icon">
                      <Sparkles size={18} />
                    </span>

                    <span className="generate-text">
                      <strong>Generate with AI</strong>
                      <small>Create short & detailed content</small>
                    </span>

                    <ArrowUpRight size={19} />
                  </motion.button>
                </div>
              </motion.div>

              {/* OUTPUT */}
              <motion.div
                className="panel output-panel"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <div className="panel-header">
                  <div>
                    <div className="step-label">
                      <span>02</span>
                      AI OUTPUT
                    </div>

                    <h3>Your content, generated.</h3>

                    <p>Your AI-generated product content will appear here.</p>
                  </div>

                  <div className="generated-badge">
                    <span />
                    Ready
                  </div>
                </div>

                <div className="output-preview">
                  {/* LOADING */}
                  {isGenerating ? (
                    <motion.div
                      className="generation-loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                    >
                      <div className="loading-orb">
                        <Sparkles size={28} />
                      </div>

                      <h4>Creating your content...</h4>

                      <p>
                        Our AI is turning your product details into high-quality
                        marketing copy.
                      </p>

                      <div className="loading-bar">
                        <div />
                      </div>

                      <span className="loading-text">
                        Analysing product information
                      </span>
                    </motion.div>
                  ) : generationError ? (
                    /* ERROR */
                    <div className="generation-error">
                      <div className="error-icon">
                        <AlertCircle size={25} />
                      </div>

                      <h4>Generation failed</h4>

                      <p>{generationError}</p>

                      <button
                        type="button"
                        onClick={handleGenerate}
                        className="retry-button"
                      >
                        Try Again
                      </button>
                    </div>
                  ) : generatedContent ? (
                    /* GENERATED CONTENT */
                    <motion.div
                      className="generated-content"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {/* SHORT DESCRIPTION */}
                      <div className="generated-section">
                        <div className="generated-section-header">
                          <div>
                            <span>SHORT DESCRIPTION</span>
                            <h4>Quick product copy</h4>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              navigator.clipboard.writeText(
                                generatedContent.shortDescription || "",
                              )
                            }
                          >
                            Copy
                          </button>
                        </div>

                        <textarea
                          value={generatedContent.shortDescription || ""}
                          onChange={(event) =>
                            setGeneratedContent((current) => ({
                              ...current,
                              shortDescription: event.target.value,
                            }))
                          }
                        />
                      </div>

                      {/* DETAILED DESCRIPTION */}
                      <div className="generated-section">
                        <div className="generated-section-header">
                          <div>
                            <span>DETAILED DESCRIPTION</span>
                            <h4>Full product story</h4>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              navigator.clipboard.writeText(
                                generatedContent.detailedDescription || "",
                              )
                            }
                          >
                            Copy
                          </button>
                        </div>

                        <textarea
                          className="detailed-output"
                          value={generatedContent.detailedDescription || ""}
                          onChange={(event) =>
                            setGeneratedContent((current) => ({
                              ...current,
                              detailedDescription: event.target.value,
                            }))
                          }
                        />
                      </div>

                      {/* CLICKABLE SEO KEYWORDS */}
                      <div className="generated-section">
                        <div className="generated-section-header">
                          <div>
                            <span>SEO KEYWORDS</span>
                            <h4>Search-ready keywords</h4>
                          </div>
                        </div>

                        <div className="keyword-list">
                          {(generatedContent.seoKeywords || []).map(
                            (keyword, index) => (
                              <a
                                key={`${keyword}-${index}`}
                                href={`https://www.google.com/search?q=${encodeURIComponent(
                                  keyword,
                                )}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={`Search "${keyword}" on Google`}
                              >
                                {keyword}
                                <ArrowUpRight size={10} />
                              </a>
                            ),
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    /* EMPTY */
                    <>
                      <div className="output-empty-icon">
                        <div className="output-icon-glow">
                          <Sparkles size={27} />
                        </div>
                      </div>

                      <h4>Ready when you are.</h4>

                      <p>
                        Complete the product form and generate your first
                        AI-powered description.
                      </p>

                      <div className="output-types">
                        <div>
                          <FileText size={15} />
                          <span>Short Description</span>
                        </div>

                        <div>
                          <FileText size={15} />
                          <span>Detailed Description</span>
                        </div>

                        <div>
                          <Sparkles size={15} />
                          <span>SEO Keywords</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            </section>

            {/* STATS */}
            <motion.section
              className="stats-row"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
            >
              <div className="stat-card">
                <div className="stat-icon purple">
                  <Sparkles size={17} />
                </div>

                <div>
                  <span>AI GENERATIONS</span>
                  <strong>0</strong>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">
                  <FileText size={17} />
                </div>

                <div>
                  <span>CONTENT CREATED</span>
                  <strong>0</strong>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">
                  <History size={17} />
                </div>

                <div>
                  <span>SAVED PRODUCTS</span>
                  <strong>0</strong>
                </div>
              </div>
            </motion.section>
          </>
        )}
      </main>
    </div>
  );
}

export default App;

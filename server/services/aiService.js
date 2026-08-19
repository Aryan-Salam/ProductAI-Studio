const { GoogleGenAI } = require("@google/genai");

const generateProductContent = async ({
  productName,
  category,
  features,
  price,
  targetAudience,
  tone,
}) => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing in .env");
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
  });

  const prompt = `
You are an expert e-commerce copywriter and product marketing specialist.

Create high-quality marketing content for the following product.

PRODUCT INFORMATION:
Product Name: ${productName}
Category: ${category}
Features: ${features.join(", ")}
Price: ₹${price}
Target Audience: ${targetAudience}
Writing Tone: ${tone}

TASK:
Generate:
1. A compelling short product description of approximately 40-60 words.
2. A detailed product description of approximately 120-180 words.
3. 5-8 relevant SEO keywords.

IMPORTANT:
- Do not invent technical specifications that were not provided.
- Do not make false claims.
- Mention the actual product benefits based only on the provided information.
- Make the writing natural and professional.
- Keep the target audience in mind.
- Make the content suitable for an e-commerce website.

RETURN ONLY VALID JSON in exactly this format:

{
  "shortDescription": "string",
  "detailedDescription": "string",
  "seoKeywords": ["keyword1", "keyword2", "keyword3"]
}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("AI returned an empty response");
  }

  let cleanedText = text;

  if (cleanedText.startsWith("```json")) {
    cleanedText = cleanedText.replace(/^```json\s*/, "");
    cleanedText = cleanedText.replace(/\s*```$/, "");
  } else if (cleanedText.startsWith("```")) {
    cleanedText = cleanedText.replace(/^```\s*/, "");
    cleanedText = cleanedText.replace(/\s*```$/, "");
  }

  try {
    const parsed = JSON.parse(cleanedText);

    return {
      shortDescription: parsed.shortDescription || "",
      detailedDescription: parsed.detailedDescription || "",
      seoKeywords: Array.isArray(parsed.seoKeywords) ? parsed.seoKeywords : [],
    };
  } catch (error) {
    console.error("AI JSON parsing error:", error);
    console.error("Raw AI response:", text);

    throw new Error("AI returned an invalid response format");
  }
};

module.exports = {
  generateProductContent,
};

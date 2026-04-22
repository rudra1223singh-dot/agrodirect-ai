/**
 * AI Service
 * Google Gemini AI integration for product recommendations,
 * demand forecasting, price suggestions, and trending analysis.
 */

const { config } = require('../config/env');

let genAI = null;

/**
 * Initialize Google GenAI (lazy).
 */
const getGenAI = () => {
  if (!config.GEMINI_API_KEY) return null;

  if (!genAI) {
    const { GoogleGenAI } = require('@google/genai');
    genAI = new GoogleGenAI({ apiKey: config.GEMINI_API_KEY });
  }
  return genAI;
};

/**
 * Get personalized product recommendations.
 */
const getRecommendations = async (userPreferences, availableProducts) => {
  const ai = getGenAI();
  if (!ai) return getFallbackRecommendations(availableProducts);

  try {
    const prompt = `You are an AI recommendation engine for AgroDirect AI, a farm-to-consumer marketplace.
Based on the user's preferences and browsing history, recommend the best products.

User Preferences: ${JSON.stringify(userPreferences)}
Available Products: ${JSON.stringify(availableProducts.slice(0, 20))}

Return a JSON array of product IDs ranked by relevance. Return ONLY valid JSON, no explanation.
Format: ["id1", "id2", "id3"]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Recommendation error:', error.message);
    return getFallbackRecommendations(availableProducts);
  }
};

/**
 * Get demand forecast data for analytics dashboard.
 */
const getDemandForecast = async (category, region) => {
  const ai = getGenAI();
  if (!ai) return getFallbackForecast();

  try {
    const prompt = `Generate realistic 7-day demand forecast data for agricultural products.
Category: ${category || 'All'}
Region: ${region || 'India'}

Return JSON array with this exact format, no explanation:
[{"name":"Mon","demand":4000,"supply":2400},{"name":"Tue","demand":3000,"supply":1398}...]
Include all 7 days: Mon through Sun. Use realistic numbers.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Forecast error:', error.message);
    return getFallbackForecast();
  }
};

/**
 * Get AI-powered price suggestion for a product.
 */
const getPriceSuggestion = async (product, marketData) => {
  const ai = getGenAI();
  if (!ai) return { suggestedPrice: product.price, confidence: 0.5, reason: 'AI unavailable' };

  try {
    const prompt = `You are a pricing AI for AgroDirect AI marketplace.
Analyze the product and suggest optimal pricing.

Product: ${JSON.stringify(product)}
Market Data: ${JSON.stringify(marketData || {})}

Return JSON only:
{"suggestedPrice": <number>, "confidence": <0-1>, "reason": "<short explanation>"}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Price error:', error.message);
    return { suggestedPrice: product.price, confidence: 0.5, reason: 'AI unavailable' };
  }
};

/**
 * Get trending products analysis.
 */
const getTrendingAnalysis = async (products) => {
  const ai = getGenAI();
  if (!ai) {
    // Fallback: sort by views + totalSold
    return products
      .sort((a, b) => (b.views + b.totalSold) - (a.views + a.totalSold))
      .slice(0, 10)
      .map((p) => p._id || p.id);
  }

  try {
    const prompt = `Analyze these agricultural products and identify trending items.
Consider: views, sales, ratings, organic preference trends, seasonal relevance.

Products: ${JSON.stringify(products.slice(0, 30))}
Current month: ${new Date().toLocaleString('default', { month: 'long' })}

Return JSON array of product IDs sorted by trending score. Return ONLY valid JSON.
Format: ["id1", "id2", "id3"]`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: prompt,
    });

    const text = response.text.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Trending error:', error.message);
    return products.slice(0, 10).map((p) => p._id || p.id);
  }
};

// ---- Fallback data (when AI is unavailable) ----

const getFallbackRecommendations = (products) =>
  products.slice(0, 6).map((p) => p._id || p.id);

const getFallbackForecast = () => [
  { name: 'Mon', demand: 4000, supply: 2400 },
  { name: 'Tue', demand: 3000, supply: 1398 },
  { name: 'Wed', demand: 2000, supply: 9800 },
  { name: 'Thu', demand: 2780, supply: 3908 },
  { name: 'Fri', demand: 1890, supply: 4800 },
  { name: 'Sat', demand: 2390, supply: 3800 },
  { name: 'Sun', demand: 3490, supply: 4300 },
];

module.exports = {
  getRecommendations,
  getDemandForecast,
  getPriceSuggestion,
  getTrendingAnalysis,
};

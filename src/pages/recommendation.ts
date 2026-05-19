
/**
 * Simple recommendation system based on local storage tracking.
 * Tracks product views to influence sorting on the home page.
 */

const STORAGE_KEY = 'product_interactions';

interface InteractionData {
  [productId: string]: number;
}

export const trackProductView = (productId: string) => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    const interactions: InteractionData = data ? JSON.parse(data) : {};
    
    interactions[productId] = (interactions[productId] || 0) + 1;
    
    // Keep only the top 50 most interacted products to save space
    const sortedEntries = Object.entries(interactions)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 50);
      
    const limitedInteractions = Object.fromEntries(sortedEntries);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(limitedInteractions));
  } catch (error) {
    console.error('Error tracking product view:', error);
  }
};

export const getProductInteractions = (): InteractionData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.error('Error getting product interactions:', error);
    return {};
  }
};

/**
 * Shuffles an array randomly.
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

/**
 * Scores products based on interactions and a random factor.
 */
export const scoreProducts = <T extends { id: string }>(products: T[]): T[] => {
  const interactions = getProductInteractions();
  
  return products
    .map(product => ({
      product,
      // Score = (viewCount * 10) + random factor (0-5)
      // This ensures highly viewed products stay near top but with some variety
      score: ((interactions[product.id] || 0) * 10) + (Math.random() * 5)
    }))
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);
};

import { Product, Farmer } from '../types';

// Hardcoded for now. For production, use import.meta.env.VITE_API_URL
const API_BASE_URL = 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export const api = {
  getProducts: async (): Promise<Product[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);
      if (!response.ok) throw new Error('Failed to fetch products');
      const json: ApiResponse<any[]> = await response.json();
      
      // Map backend model to frontend Product type expectations
      return json.data.map(p => ({
        id: p._id || p.id,
        name: p.name,
        price: p.price,
        unit: p.unit,
        category: p.category,
        farmerName: p.farmerName,
        rating: p.rating || 0,
        image: p.image,
        isOrganic: p.isOrganic
      }));
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  },

  getFarmers: async (): Promise<Farmer[]> => {
    try {
      const response = await fetch(`${API_BASE_URL}/farmers`);
      if (!response.ok) throw new Error('Failed to fetch farmers');
      const json: ApiResponse<Farmer[]> = await response.json();
      
      // Backend already maps it perfectly, just return data
      return json.data;
    } catch (error) {
      console.error('Error fetching farmers:', error);
      return [];
    }
  },

  joinWaitlist: async (data: { fullName: string; email: string; role: string }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/waitlist/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });
      
      const json = await response.json();
      if (!response.ok) {
        throw new Error(json.message || 'Failed to join waitlist');
      }
      return json;
    } catch (error: any) {
      throw error;
    }
  }
};

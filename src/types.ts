export interface Product {
  id: string;
  name: string;
  price: number;
  unit: string;
  category: 'Vegetables' | 'Fruits' | 'Organic' | 'Dairy' | 'Grains';
  farmerName: string;
  rating: number;
  image: string;
  isOrganic?: boolean;
}

export interface Farmer {
  id: string;
  name: string;
  farmName: string;
  location: string;
  rating: number;
  image: string;
  story: string;
  isVerified: boolean;
  specialties: string[];
}

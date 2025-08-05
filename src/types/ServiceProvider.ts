export interface ServiceProvider {
  id: number;
  name: string;
  username?: string;
  phone: string;
  age: number;
  height: number;
  weight: number;
  bust: number;
  category: string;
  hourlyRate: number;
  halfDayRate: number;
  nightRate: number;
  type: 'vip' | 'premium' | 'standard';
  verified: boolean;
  image: string;
  images?: string[];
  location: string;
  description: string;
  photos: number;
  comments: number;
  atHome: boolean;
  outcall: boolean;
  services?: string[];
  published?: boolean;
  verificationPhoto?: string;
}
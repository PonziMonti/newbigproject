import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          phone: string;
          username: string | null;
          age: number;
          height: number;
          weight: number;
          bust: number;
          category: string;
          hourly_rate: number;
          half_day_rate: number;
          night_rate: number;
          type: string;
          verified: boolean;
          image: string;
          images: string[];
          location: string;
          description: string;
          photos: number;
          comments_count: number;
          at_home: boolean;
          outcall: boolean;
          services: string[];
          published: boolean;
          verification_photo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          phone: string;
          username?: string | null;
          age?: number;
          height?: number;
          weight?: number;
          bust?: number;
          category: string;
          hourly_rate?: number;
          half_day_rate?: number;
          night_rate?: number;
          type?: string;
          verified?: boolean;
          image: string;
          images?: string[];
          location?: string;
          description?: string;
          photos?: number;
          comments_count?: number;
          at_home?: boolean;
          outcall?: boolean;
          services?: string[];
          published?: boolean;
          verification_photo?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          phone?: string;
          username?: string | null;
          age?: number;
          height?: number;
          weight?: number;
          bust?: number;
          category?: string;
          hourly_rate?: number;
          half_day_rate?: number;
          night_rate?: number;
          type?: string;
          verified?: boolean;
          image?: string;
          images?: string[];
          location?: string;
          description?: string;
          photos?: number;
          comments_count?: number;
          at_home?: boolean;
          outcall?: boolean;
          services?: string[];
          published?: boolean;
          verification_photo?: string | null;
        };
      };
      comments: {
        Row: {
          id: string;
          profile_id: string;
          author: string;
          text: string;
          approved: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          author?: string;
          text: string;
          approved?: boolean;
        };
        Update: {
          id?: string;
          profile_id?: string;
          author?: string;
          text?: string;
          approved?: boolean;
        };
      };
    };
  };
};
/*
  # Create profiles and comments tables

  1. New Tables
    - `profiles`
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `phone` (text)
      - `username` (text, nullable)
      - `age` (integer)
      - `height` (integer)
      - `weight` (integer)
      - `bust` (numeric)
      - `category` (text)
      - `hourly_rate` (integer)
      - `half_day_rate` (integer)
      - `night_rate` (integer)
      - `type` (text)
      - `verified` (boolean)
      - `image` (text)
      - `images` (jsonb)
      - `location` (text)
      - `description` (text)
      - `photos` (integer)
      - `comments_count` (integer)
      - `at_home` (boolean)
      - `outcall` (boolean)
      - `services` (jsonb)
      - `published` (boolean)
      - `verification_photo` (text, nullable)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `comments`
      - `id` (uuid, primary key)
      - `profile_id` (uuid, references profiles)
      - `author` (text)
      - `text` (text)
      - `approved` (boolean)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage their own profiles
    - Add policies for public read access to published profiles
    - Add policies for comments
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  phone text NOT NULL,
  username text,
  age integer NOT NULL DEFAULT 18,
  height integer NOT NULL DEFAULT 160,
  weight integer NOT NULL DEFAULT 50,
  bust numeric NOT NULL DEFAULT 1,
  category text NOT NULL,
  hourly_rate integer NOT NULL DEFAULT 0,
  half_day_rate integer NOT NULL DEFAULT 0,
  night_rate integer NOT NULL DEFAULT 0,
  type text NOT NULL DEFAULT 'standard',
  verified boolean NOT NULL DEFAULT false,
  image text NOT NULL,
  images jsonb DEFAULT '[]'::jsonb,
  location text NOT NULL DEFAULT 'Ташкент',
  description text DEFAULT '',
  photos integer NOT NULL DEFAULT 1,
  comments_count integer NOT NULL DEFAULT 0,
  at_home boolean NOT NULL DEFAULT true,
  outcall boolean NOT NULL DEFAULT true,
  services jsonb DEFAULT '[]'::jsonb,
  published boolean NOT NULL DEFAULT false,
  verification_photo text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create comments table
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  author text NOT NULL DEFAULT 'Аноним',
  text text NOT NULL,
  approved boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read published profiles"
  ON profiles
  FOR SELECT
  TO public
  USING (published = true);

CREATE POLICY "Users can read own profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profiles"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own profiles"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own profiles"
  ON profiles
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Comments policies
CREATE POLICY "Anyone can read approved comments"
  ON comments
  FOR SELECT
  TO public
  USING (approved = true);

CREATE POLICY "Anyone can insert comments"
  ON comments
  FOR INSERT
  TO public
  WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to automatically update updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
-- Supabase SQL Schema Setup for Sumit Sharma Portfolio
-- Paste this script into your Supabase Dashboard -> SQL Editor and click "RUN".

-- 1. Create Portfolio Data Table
CREATE TABLE IF NOT EXISTS public.portfolio (
    id TEXT PRIMARY KEY DEFAULT 'sumit_portfolio_data',
    data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.portfolio ENABLE ROW LEVEL SECURITY;

-- 3. Policy: Allow anyone (anon + authenticated) to READ portfolio data
CREATE POLICY "Public Read Access" 
ON public.portfolio 
FOR SELECT 
USING (true);

-- 4. Policy: Allow anyone (or authenticated admin) to INSERT portfolio data
CREATE POLICY "Public Insert Access" 
ON public.portfolio 
FOR INSERT 
WITH CHECK (true);

-- 5. Policy: Allow anyone (or authenticated admin) to UPDATE portfolio data
CREATE POLICY "Public Update Access" 
ON public.portfolio 
FOR UPDATE 
USING (true);

-- 6. Insert Initial Default Record (if not exists)
INSERT INTO public.portfolio (id, data)
VALUES ('sumit_portfolio_data', '{
  "hero": {
    "name": "Sumit Sharma",
    "title": "Computer Science Engineering",
    "photo": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600",
    "bio": "Computer Science Engineering student passionate about crafting sleek, high-performance web applications, zero-gravity interactive UIs, and robust backend microservices.",
    "openToWork": true,
    "statusText": "Open to Full-Time & Internship Roles"
  },
  "skills": [],
  "projects": [],
  "certificates": [],
  "contact": {}
}')
ON CONFLICT (id) DO NOTHING;

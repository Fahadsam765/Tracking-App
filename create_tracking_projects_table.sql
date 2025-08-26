-- Create tracking_projects table for storing Quick Create project data
CREATE TABLE tracking_projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  project_name TEXT NOT NULL,
  subaccount_id TEXT NOT NULL,
  website_url TEXT NOT NULL,
  conversion_urls TEXT NOT NULL,
  site_type TEXT NOT NULL CHECK (site_type IN ('lead-gen', 'ecommerce')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'deleted')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE tracking_projects ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own projects
CREATE POLICY "Users can view own projects" ON tracking_projects
  FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can insert their own projects
CREATE POLICY "Users can insert own projects" ON tracking_projects
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own projects
CREATE POLICY "Users can update own projects" ON tracking_projects
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Users can delete their own projects
CREATE POLICY "Users can delete own projects" ON tracking_projects
  FOR DELETE USING (auth.uid() = user_id);

-- Create index for better performance
CREATE INDEX idx_tracking_projects_user_id ON tracking_projects(user_id);
CREATE INDEX idx_tracking_projects_created_at ON tracking_projects(created_at);

-- Add comment to table
COMMENT ON TABLE tracking_projects IS 'Stores tracking project data created via Quick Create feature';

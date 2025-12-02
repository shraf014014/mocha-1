
CREATE TABLE brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  contact_name TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  country TEXT,
  category TEXT,
  halal_status TEXT,
  budget_range TEXT,
  onboarding_status TEXT DEFAULT 'pending',
  notes TEXT,
  user_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brands_brand_id ON brands(brand_id);
CREATE INDEX idx_brands_user_id ON brands(user_id);

CREATE TABLE influencers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  influencer_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  handle TEXT NOT NULL,
  platform TEXT NOT NULL,
  country TEXT,
  followers INTEGER DEFAULT 0,
  avg_likes INTEGER DEFAULT 0,
  avg_comments INTEGER DEFAULT 0,
  avg_shares INTEGER DEFAULT 0,
  rate_per_post REAL DEFAULT 0,
  halal_affiliation TEXT,
  onboarding_status TEXT DEFAULT 'pending',
  user_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_influencers_influencer_id ON influencers(influencer_id);
CREATE INDEX idx_influencers_user_id ON influencers(user_id);

CREATE TABLE campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id TEXT NOT NULL UNIQUE,
  brand_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  campaign_type TEXT,
  market TEXT,
  total_budget REAL DEFAULT 0,
  agency_fee_percent REAL DEFAULT 15,
  status TEXT DEFAULT 'draft',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_campaigns_campaign_id ON campaigns(campaign_id);
CREATE INDEX idx_campaigns_brand_id ON campaigns(brand_id);

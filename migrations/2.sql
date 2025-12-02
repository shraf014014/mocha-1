
CREATE TABLE campaign_influencers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  influencer_id INTEGER NOT NULL,
  deliverable TEXT,
  rate REAL DEFAULT 0,
  impressions INTEGER DEFAULT 0,
  engagements INTEGER DEFAULT 0,
  link_clicks INTEGER DEFAULT 0,
  proof_url TEXT,
  payment_status TEXT DEFAULT 'pending',
  shortlist_status TEXT DEFAULT 'pending',
  contract_status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_campaign_influencers_campaign_id ON campaign_influencers(campaign_id);
CREATE INDEX idx_campaign_influencers_influencer_id ON campaign_influencers(influencer_id);

CREATE TABLE payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  transaction_id TEXT NOT NULL UNIQUE,
  payment_date DATE,
  payment_type TEXT,
  related_id INTEGER,
  counterparty TEXT,
  amount REAL DEFAULT 0,
  currency TEXT DEFAULT 'USD',
  fx_rate REAL DEFAULT 1.0,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX idx_payments_related_id ON payments(related_id);

CREATE TABLE content_calendar (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  content_date DATE,
  campaign_id INTEGER NOT NULL,
  influencer_id INTEGER NOT NULL,
  platform TEXT,
  content_type TEXT,
  status TEXT DEFAULT 'scheduled',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_content_calendar_campaign_id ON content_calendar(campaign_id);
CREATE INDEX idx_content_calendar_influencer_id ON content_calendar(influencer_id);
CREATE INDEX idx_content_calendar_date ON content_calendar(content_date);

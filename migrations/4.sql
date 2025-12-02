
CREATE TABLE deliverable_tracking (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_influencer_id INTEGER NOT NULL,
  deliverable_name TEXT NOT NULL,
  status TEXT DEFAULT 'planned',
  proof_link TEXT,
  internal_notes TEXT,
  submitted_at DATETIME,
  approved_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_deliverable_tracking_campaign_influencer ON deliverable_tracking(campaign_influencer_id);

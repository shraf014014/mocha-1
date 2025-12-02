
CREATE TABLE brand_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  influencer_id INTEGER NOT NULL,
  brand_id INTEGER NOT NULL,
  rating INTEGER NOT NULL,
  comment TEXT,
  would_recommend BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brand_feedback_campaign ON brand_feedback(campaign_id);
CREATE INDEX idx_brand_feedback_influencer ON brand_feedback(influencer_id);

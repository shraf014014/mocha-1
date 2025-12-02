
CREATE TABLE brand_wishlists (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand_id INTEGER NOT NULL,
  request_title TEXT NOT NULL,
  platform TEXT,
  country TEXT,
  min_followers INTEGER,
  max_followers INTEGER,
  halal_requirement TEXT,
  budget_range TEXT,
  additional_requirements TEXT,
  status TEXT DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_brand_wishlists_brand ON brand_wishlists(brand_id);
CREATE INDEX idx_brand_wishlists_status ON brand_wishlists(status);

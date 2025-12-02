
CREATE TABLE lead_pipeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  stage TEXT DEFAULT 'lead',
  previous_stage TEXT,
  notes TEXT,
  moved_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_lead_pipeline_entity ON lead_pipeline(entity_type, entity_id);

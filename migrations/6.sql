
CREATE TABLE halal_certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id INTEGER NOT NULL,
  certificate_name TEXT NOT NULL,
  certificate_url TEXT NOT NULL,
  issuing_body TEXT,
  issue_date DATE,
  expiry_date DATE,
  status TEXT DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_halal_certificates_entity ON halal_certificates(entity_type, entity_id);
CREATE INDEX idx_halal_certificates_expiry ON halal_certificates(expiry_date);

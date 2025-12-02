import { Hono } from "hono";
import { cors } from "hono/cors";
import { getCookie, setCookie } from "hono/cookie";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  MOCHA_SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Auth endpoints
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60,
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "Not authenticated" }, 401);
  }
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM user_roles WHERE user_id = ?"
  ).bind(user.id).all();
  
  return c.json({
    ...user,
    role: results.length > 0 ? results[0] : null
  });
});

app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
      apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Settings endpoints
app.get("/api/settings", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM settings ORDER BY category, setting_key"
  ).all();
  
  return c.json(results);
});

// Dashboard KPIs
app.get("/api/dashboard/kpis", authMiddleware, async (c) => {
  const totalCampaigns = await c.env.DB.prepare(
    "SELECT COUNT(*) as count FROM campaigns"
  ).first();
  
  const totalSpend = await c.env.DB.prepare(
    "SELECT SUM(total_budget) as total FROM campaigns WHERE status != 'cancelled'"
  ).first();
  
  const agencyFees = await c.env.DB.prepare(
    "SELECT SUM(total_budget * agency_fee_percent / 100) as total FROM campaigns WHERE status != 'cancelled'"
  ).first();
  
  const avgEngagement = await c.env.DB.prepare(
    "SELECT AVG(CAST(engagements AS REAL) / NULLIF(impressions, 0) * 100) as avg_er FROM campaign_influencers WHERE impressions > 0"
  ).first();
  
  const avgCPM = await c.env.DB.prepare(
    "SELECT AVG(CAST(rate AS REAL) / NULLIF(impressions, 0) * 1000) as avg_cpm FROM campaign_influencers WHERE impressions > 0"
  ).first();
  
  return c.json({
    totalCampaigns: totalCampaigns?.count || 0,
    totalSpend: totalSpend?.total || 0,
    agencyFees: agencyFees?.total || 0,
    avgEngagementRate: avgEngagement?.avg_er || 0,
    avgCPM: avgCPM?.avg_cpm || 0
  });
});

// Brands endpoints
app.get("/api/brands", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM brands ORDER BY created_at DESC"
  ).all();
  
  return c.json(results);
});

app.get("/api/brands/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const brand = await c.env.DB.prepare(
    "SELECT * FROM brands WHERE id = ?"
  ).bind(id).first();
  
  if (!brand) {
    return c.json({ error: "Brand not found" }, 404);
  }
  
  return c.json(brand);
});

app.post("/api/brands", authMiddleware, async (c) => {
  const body = await c.req.json();
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "Not authenticated" }, 401);
  }
  
  const lastBrand = await c.env.DB.prepare(
    "SELECT brand_id FROM brands ORDER BY id DESC LIMIT 1"
  ).first();
  
  const nextNum = lastBrand ? parseInt((lastBrand.brand_id as string).split('-')[1]) + 1 : 1;
  const brandId = `BR-${String(nextNum).padStart(4, '0')}`;
  
  await c.env.DB.prepare(
    `INSERT INTO brands (brand_id, name, contact_name, contact_email, contact_phone, country, category, halal_status, budget_range, onboarding_status, notes, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    brandId,
    body.name,
    body.contact_name || null,
    body.contact_email || null,
    body.contact_phone || null,
    body.country || null,
    body.category || null,
    body.halal_status || null,
    body.budget_range || null,
    body.onboarding_status || 'pending',
    body.notes || null,
    user.id
  ).run();
  
  return c.json({ brandId }, 201);
});

// Influencers endpoints
app.get("/api/influencers", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM influencers ORDER BY created_at DESC"
  ).all();
  
  return c.json(results);
});

app.post("/api/influencers", authMiddleware, async (c) => {
  const body = await c.req.json();
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "Not authenticated" }, 401);
  }
  
  const lastInfluencer = await c.env.DB.prepare(
    "SELECT influencer_id FROM influencers ORDER BY id DESC LIMIT 1"
  ).first();
  
  const nextNum = lastInfluencer ? parseInt((lastInfluencer.influencer_id as string).split('-')[1]) + 1 : 1;
  const influencerId = `IF-${String(nextNum).padStart(4, '0')}`;
  
  await c.env.DB.prepare(
    `INSERT INTO influencers (influencer_id, name, handle, platform, country, followers, avg_likes, avg_comments, avg_shares, rate_per_post, halal_affiliation, onboarding_status, user_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    influencerId,
    body.name,
    body.handle,
    body.platform,
    body.country || null,
    body.followers || 0,
    body.avg_likes || 0,
    body.avg_comments || 0,
    body.avg_shares || 0,
    body.rate_per_post || 0,
    body.halal_affiliation || null,
    body.onboarding_status || 'pending',
    user.id
  ).run();
  
  return c.json({ influencerId }, 201);
});

// Campaigns endpoints
app.get("/api/campaigns", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT c.*, b.name as brand_name FROM campaigns c
     LEFT JOIN brands b ON c.brand_id = b.id
     ORDER BY c.created_at DESC`
  ).all();
  
  return c.json(results);
});

app.get("/api/campaigns/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const campaign = await c.env.DB.prepare(
    `SELECT c.*, b.name as brand_name FROM campaigns c
     LEFT JOIN brands b ON c.brand_id = b.id
     WHERE c.id = ?`
  ).bind(id).first();
  
  if (!campaign) {
    return c.json({ error: "Campaign not found" }, 404);
  }
  
  const { results: influencers } = await c.env.DB.prepare(
    `SELECT ci.*, i.name, i.handle, i.platform FROM campaign_influencers ci
     LEFT JOIN influencers i ON ci.influencer_id = i.id
     WHERE ci.campaign_id = ?`
  ).bind(id).all();
  
  return c.json({ ...campaign, influencers });
});

app.post("/api/campaigns", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  const lastCampaign = await c.env.DB.prepare(
    "SELECT campaign_id FROM campaigns ORDER BY id DESC LIMIT 1"
  ).first();
  
  const nextNum = lastCampaign ? parseInt((lastCampaign.campaign_id as string).split('-')[1]) + 1 : 1;
  const campaignId = `CP-${String(nextNum).padStart(4, '0')}`;
  
  const result = await c.env.DB.prepare(
    `INSERT INTO campaigns (campaign_id, brand_id, name, start_date, end_date, campaign_type, market, total_budget, agency_fee_percent, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    campaignId,
    body.brand_id,
    body.name,
    body.start_date || null,
    body.end_date || null,
    body.campaign_type || null,
    body.market || null,
    body.total_budget || 0,
    body.agency_fee_percent || 15,
    body.status || 'draft'
  ).run();
  
  return c.json({ id: result.meta.last_row_id, campaignId }, 201);
});

// Campaign influencers
app.post("/api/campaigns/:id/influencers", authMiddleware, async (c) => {
  const campaignId = c.req.param("id");
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO campaign_influencers (campaign_id, influencer_id, deliverable, rate, shortlist_status)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    campaignId,
    body.influencer_id,
    body.deliverable || null,
    body.rate || 0,
    'pending'
  ).run();
  
  return c.json({ success: true }, 201);
});

app.patch("/api/campaigns/:campaignId/influencers/:influencerId", authMiddleware, async (c) => {
  const { campaignId, influencerId } = c.req.param();
  const body = await c.req.json();
  
  const updates: string[] = [];
  const values: any[] = [];
  
  if (body.shortlist_status) {
    updates.push("shortlist_status = ?");
    values.push(body.shortlist_status);
  }
  if (body.contract_status) {
    updates.push("contract_status = ?");
    values.push(body.contract_status);
  }
  if (body.payment_status) {
    updates.push("payment_status = ?");
    values.push(body.payment_status);
  }
  if (body.impressions !== undefined) {
    updates.push("impressions = ?");
    values.push(body.impressions);
  }
  if (body.engagements !== undefined) {
    updates.push("engagements = ?");
    values.push(body.engagements);
  }
  if (body.link_clicks !== undefined) {
    updates.push("link_clicks = ?");
    values.push(body.link_clicks);
  }
  if (body.proof_url) {
    updates.push("proof_url = ?");
    values.push(body.proof_url);
  }
  
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(campaignId, influencerId);
    
    await c.env.DB.prepare(
      `UPDATE campaign_influencers SET ${updates.join(", ")} WHERE campaign_id = ? AND influencer_id = ?`
    ).bind(...values).run();
  }
  
  return c.json({ success: true });
});

// Payments
app.get("/api/payments", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM payments ORDER BY payment_date DESC"
  ).all();
  
  return c.json(results);
});

app.post("/api/payments", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  const lastPayment = await c.env.DB.prepare(
    "SELECT transaction_id FROM payments ORDER BY id DESC LIMIT 1"
  ).first();
  
  const nextNum = lastPayment ? parseInt((lastPayment.transaction_id as string).split('-')[1]) + 1 : 1;
  const transactionId = `TX-${String(nextNum).padStart(4, '0')}`;
  
  await c.env.DB.prepare(
    `INSERT INTO payments (transaction_id, payment_date, payment_type, related_id, counterparty, amount, currency, fx_rate, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    transactionId,
    body.payment_date,
    body.payment_type,
    body.related_id || null,
    body.counterparty,
    body.amount,
    body.currency || 'USD',
    body.fx_rate || 1.0,
    body.status || 'pending'
  ).run();
  
  return c.json({ transactionId }, 201);
});

// Notifications
app.get("/api/notifications", authMiddleware, async (c) => {
  const user = c.get("user");
  
  if (!user) {
    return c.json({ error: "Not authenticated" }, 401);
  }
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50"
  ).bind(user.id).all();
  
  return c.json(results);
});

app.post("/api/notifications", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO notifications (user_id, notification_type, title, message, related_id)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    body.user_id,
    body.notification_type,
    body.title,
    body.message || null,
    body.related_id || null
  ).run();
  
  return c.json({ success: true }, 201);
});

app.patch("/api/notifications/:id/read", authMiddleware, async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare(
    "UPDATE notifications SET is_read = 1 WHERE id = ?"
  ).bind(id).run();
  
  return c.json({ success: true });
});

// Compliance & Certificates
app.get("/api/compliance/certificates", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT hc.*, 
      CASE 
        WHEN hc.entity_type = 'brand' THEN b.name
        WHEN hc.entity_type = 'influencer' THEN i.name
        ELSE NULL
      END as entity_name
     FROM halal_certificates hc
     LEFT JOIN brands b ON hc.entity_type = 'brand' AND hc.entity_id = b.id
     LEFT JOIN influencers i ON hc.entity_type = 'influencer' AND hc.entity_id = i.id
     ORDER BY hc.expiry_date ASC`
  ).all();
  
  return c.json(results);
});

app.post("/api/compliance/certificates", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO halal_certificates (entity_type, entity_id, certificate_name, certificate_url, issuing_body, issue_date, expiry_date, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    body.entity_type,
    body.entity_id,
    body.certificate_name,
    body.certificate_url,
    body.issuing_body || null,
    body.issue_date || null,
    body.expiry_date || null,
    body.status || 'active'
  ).run();
  
  return c.json({ success: true }, 201);
});

// Media Library
app.get("/api/media", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM media_library ORDER BY created_at DESC"
  ).all();
  
  return c.json(results);
});

app.post("/api/media", authMiddleware, async (c) => {
  const body = await c.req.json();
  const user = c.get("user");
  
  await c.env.DB.prepare(
    `INSERT INTO media_library (file_name, file_url, file_type, file_size, description, tags, linked_entity_type, linked_entity_id, uploaded_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    body.file_name,
    body.file_url,
    body.file_type,
    body.file_size || null,
    body.description || null,
    body.tags || null,
    body.linked_entity_type || null,
    body.linked_entity_id || null,
    user?.id || null
  ).run();
  
  return c.json({ success: true }, 201);
});

// Brand Wishlists
app.get("/api/wishlists", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT bw.*, b.name as brand_name FROM brand_wishlists bw
     LEFT JOIN brands b ON bw.brand_id = b.id
     ORDER BY bw.created_at DESC`
  ).all();
  
  return c.json(results);
});

app.post("/api/wishlists", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO brand_wishlists (brand_id, request_title, platform, country, min_followers, max_followers, halal_requirement, budget_range, additional_requirements, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    body.brand_id,
    body.request_title,
    body.platform || null,
    body.country || null,
    body.min_followers || null,
    body.max_followers || null,
    body.halal_requirement || null,
    body.budget_range || null,
    body.additional_requirements || null,
    body.status || 'pending'
  ).run();
  
  return c.json({ success: true }, 201);
});

// Activity Notes
app.get("/api/notes/:entityType/:entityId", authMiddleware, async (c) => {
  const { entityType, entityId } = c.req.param();
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM activity_notes WHERE entity_type = ? AND entity_id = ? ORDER BY created_at DESC"
  ).bind(entityType, entityId).all();
  
  return c.json(results);
});

app.post("/api/notes", authMiddleware, async (c) => {
  const body = await c.req.json();
  const user = c.get("user");
  
  await c.env.DB.prepare(
    `INSERT INTO activity_notes (entity_type, entity_id, note_type, note_text, created_by)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    body.entity_type,
    body.entity_id,
    body.note_type,
    body.note_text,
    user?.id || 'system'
  ).run();
  
  return c.json({ success: true }, 201);
});

// Lead Pipeline
app.get("/api/pipeline/:entityType/:entityId", authMiddleware, async (c) => {
  const { entityType, entityId } = c.req.param();
  
  const result = await c.env.DB.prepare(
    "SELECT * FROM lead_pipeline WHERE entity_type = ? AND entity_id = ? ORDER BY moved_at DESC LIMIT 1"
  ).bind(entityType, entityId).first();
  
  return c.json(result || { stage: 'lead' });
});

app.post("/api/pipeline", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  const current = await c.env.DB.prepare(
    "SELECT stage FROM lead_pipeline WHERE entity_type = ? AND entity_id = ? ORDER BY moved_at DESC LIMIT 1"
  ).bind(body.entity_type, body.entity_id).first();
  
  await c.env.DB.prepare(
    `INSERT INTO lead_pipeline (entity_type, entity_id, stage, previous_stage, notes)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    body.entity_type,
    body.entity_id,
    body.stage,
    current?.stage || null,
    body.notes || null
  ).run();
  
  return c.json({ success: true }, 201);
});

// Brand Feedback
app.get("/api/feedback/influencer/:influencerId", authMiddleware, async (c) => {
  const influencerId = c.req.param("influencerId");
  
  const { results } = await c.env.DB.prepare(
    `SELECT bf.*, b.name as brand_name, c.name as campaign_name
     FROM brand_feedback bf
     LEFT JOIN brands b ON bf.brand_id = b.id
     LEFT JOIN campaigns c ON bf.campaign_id = c.id
     WHERE bf.influencer_id = ?
     ORDER BY bf.created_at DESC`
  ).bind(influencerId).all();
  
  return c.json(results);
});

app.post("/api/feedback", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO brand_feedback (campaign_id, influencer_id, brand_id, rating, comment, would_recommend)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).bind(
    body.campaign_id,
    body.influencer_id,
    body.brand_id,
    body.rating,
    body.comment || null,
    body.would_recommend ? 1 : 0
  ).run();
  
  return c.json({ success: true }, 201);
});

// Deliverable Tracking
app.get("/api/deliverables/campaign/:campaignId", authMiddleware, async (c) => {
  const campaignId = c.req.param("campaignId");
  
  const { results } = await c.env.DB.prepare(
    `SELECT dt.*, ci.influencer_id, i.name as influencer_name
     FROM deliverable_tracking dt
     JOIN campaign_influencers ci ON dt.campaign_influencer_id = ci.id
     JOIN influencers i ON ci.influencer_id = i.id
     WHERE ci.campaign_id = ?
     ORDER BY dt.created_at DESC`
  ).bind(campaignId).all();
  
  return c.json(results);
});

app.post("/api/deliverables", authMiddleware, async (c) => {
  const body = await c.req.json();
  
  await c.env.DB.prepare(
    `INSERT INTO deliverable_tracking (campaign_influencer_id, deliverable_name, status, proof_link, internal_notes)
     VALUES (?, ?, ?, ?, ?)`
  ).bind(
    body.campaign_influencer_id,
    body.deliverable_name,
    body.status || 'planned',
    body.proof_link || null,
    body.internal_notes || null
  ).run();
  
  return c.json({ success: true }, 201);
});

app.patch("/api/deliverables/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  
  const updates: string[] = [];
  const values: any[] = [];
  
  if (body.status) {
    updates.push("status = ?");
    values.push(body.status);
    
    if (body.status === 'submitted') {
      updates.push("submitted_at = CURRENT_TIMESTAMP");
    } else if (body.status === 'approved') {
      updates.push("approved_at = CURRENT_TIMESTAMP");
    }
  }
  
  if (body.proof_link !== undefined) {
    updates.push("proof_link = ?");
    values.push(body.proof_link);
  }
  
  if (body.internal_notes !== undefined) {
    updates.push("internal_notes = ?");
    values.push(body.internal_notes);
  }
  
  if (updates.length > 0) {
    updates.push("updated_at = CURRENT_TIMESTAMP");
    values.push(id);
    
    await c.env.DB.prepare(
      `UPDATE deliverable_tracking SET ${updates.join(", ")} WHERE id = ?`
    ).bind(...values).run();
  }
  
  return c.json({ success: true });
});

// Influencer Comparison
app.get("/api/influencers/compare", authMiddleware, async (c) => {
  const ids = c.req.query("ids")?.split(",").map(id => parseInt(id)) || [];
  
  if (ids.length === 0) {
    return c.json([]);
  }
  
  const placeholders = ids.map(() => "?").join(",");
  const { results } = await c.env.DB.prepare(
    `SELECT i.*,
      COALESCE(AVG(bf.rating), 0) as avg_rating,
      COUNT(DISTINCT ci.campaign_id) as campaign_count,
      COALESCE(AVG(CAST(ci.engagements AS REAL) / NULLIF(ci.impressions, 0) * 100), 0) as historical_er
     FROM influencers i
     LEFT JOIN brand_feedback bf ON i.id = bf.influencer_id
     LEFT JOIN campaign_influencers ci ON i.id = ci.influencer_id
     WHERE i.id IN (${placeholders})
     GROUP BY i.id`
  ).bind(...ids).all();
  
  return c.json(results);
});

// Campaign Export
app.get("/api/campaigns/export", authMiddleware, async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT c.*, b.name as brand_name FROM campaigns c
     LEFT JOIN brands b ON c.brand_id = b.id
     ORDER BY c.created_at DESC`
  ).all();
  
  return c.json(results);
});

// Campaign Clone
app.post("/api/campaigns/:id/clone", authMiddleware, async (c) => {
  const id = c.req.param("id");
  
  const campaign = await c.env.DB.prepare(
    "SELECT * FROM campaigns WHERE id = ?"
  ).bind(id).first();
  
  if (!campaign) {
    return c.json({ error: "Campaign not found" }, 404);
  }
  
  const lastCampaign = await c.env.DB.prepare(
    "SELECT campaign_id FROM campaigns ORDER BY id DESC LIMIT 1"
  ).first();
  
  const nextNum = lastCampaign ? parseInt((lastCampaign.campaign_id as string).split('-')[1]) + 1 : 1;
  const campaignId = `CP-${String(nextNum).padStart(4, '0')}`;
  
  const result = await c.env.DB.prepare(
    `INSERT INTO campaigns (campaign_id, brand_id, name, campaign_type, market, total_budget, agency_fee_percent, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    campaignId,
    campaign.brand_id,
    `${campaign.name} (Copy)`,
    campaign.campaign_type,
    campaign.market,
    campaign.total_budget,
    campaign.agency_fee_percent,
    'draft'
  ).run();
  
  const newCampaignId = result.meta.last_row_id;
  
  const { results: influencers } = await c.env.DB.prepare(
    "SELECT influencer_id, deliverable, rate FROM campaign_influencers WHERE campaign_id = ?"
  ).bind(id).all();
  
  for (const inf of influencers) {
    await c.env.DB.prepare(
      `INSERT INTO campaign_influencers (campaign_id, influencer_id, deliverable, rate, shortlist_status)
       VALUES (?, ?, ?, ?, ?)`
    ).bind(
      newCampaignId,
      inf.influencer_id,
      inf.deliverable,
      inf.rate,
      'pending'
    ).run();
  }
  
  return c.json({ id: newCampaignId, campaignId }, 201);
});

export default app;

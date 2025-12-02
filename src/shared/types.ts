import z from "zod";

export const BrandSchema = z.object({
  id: z.number(),
  brand_id: z.string(),
  name: z.string(),
  contact_name: z.string().nullable(),
  contact_email: z.string().nullable(),
  contact_phone: z.string().nullable(),
  country: z.string().nullable(),
  category: z.string().nullable(),
  halal_status: z.string().nullable(),
  budget_range: z.string().nullable(),
  onboarding_status: z.string(),
  notes: z.string().nullable(),
  user_id: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const InfluencerSchema = z.object({
  id: z.number(),
  influencer_id: z.string(),
  name: z.string(),
  handle: z.string(),
  platform: z.string(),
  country: z.string().nullable(),
  followers: z.number(),
  avg_likes: z.number(),
  avg_comments: z.number(),
  avg_shares: z.number(),
  rate_per_post: z.number(),
  halal_affiliation: z.string().nullable(),
  onboarding_status: z.string(),
  user_id: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CampaignSchema = z.object({
  id: z.number(),
  campaign_id: z.string(),
  brand_id: z.number(),
  name: z.string(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  campaign_type: z.string().nullable(),
  market: z.string().nullable(),
  total_budget: z.number(),
  agency_fee_percent: z.number(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CampaignInfluencerSchema = z.object({
  id: z.number(),
  campaign_id: z.number(),
  influencer_id: z.number(),
  deliverable: z.string().nullable(),
  rate: z.number(),
  impressions: z.number(),
  engagements: z.number(),
  link_clicks: z.number(),
  proof_url: z.string().nullable(),
  payment_status: z.string(),
  shortlist_status: z.string(),
  contract_status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const PaymentSchema = z.object({
  id: z.number(),
  transaction_id: z.string(),
  payment_date: z.string().nullable(),
  payment_type: z.string().nullable(),
  related_id: z.number().nullable(),
  counterparty: z.string().nullable(),
  amount: z.number(),
  currency: z.string(),
  fx_rate: z.number(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const NotificationSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  notification_type: z.string(),
  title: z.string(),
  message: z.string().nullable(),
  related_id: z.number().nullable(),
  is_read: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const DeliverableTrackingSchema = z.object({
  id: z.number(),
  campaign_influencer_id: z.number(),
  deliverable_name: z.string(),
  status: z.string(),
  proof_link: z.string().nullable(),
  internal_notes: z.string().nullable(),
  submitted_at: z.string().nullable(),
  approved_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ContractTemplateSchema = z.object({
  id: z.number(),
  template_name: z.string(),
  template_type: z.string(),
  file_url: z.string(),
  description: z.string().nullable(),
  is_active: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const HalalCertificateSchema = z.object({
  id: z.number(),
  entity_type: z.string(),
  entity_id: z.number(),
  certificate_name: z.string(),
  certificate_url: z.string(),
  issuing_body: z.string().nullable(),
  issue_date: z.string().nullable(),
  expiry_date: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const BrandFeedbackSchema = z.object({
  id: z.number(),
  campaign_id: z.number(),
  influencer_id: z.number(),
  brand_id: z.number(),
  rating: z.number(),
  comment: z.string().nullable(),
  would_recommend: z.number(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const MediaLibrarySchema = z.object({
  id: z.number(),
  file_name: z.string(),
  file_url: z.string(),
  file_type: z.string(),
  file_size: z.number().nullable(),
  description: z.string().nullable(),
  tags: z.string().nullable(),
  linked_entity_type: z.string().nullable(),
  linked_entity_id: z.number().nullable(),
  uploaded_by: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const ActivityNoteSchema = z.object({
  id: z.number(),
  entity_type: z.string(),
  entity_id: z.number(),
  note_type: z.string(),
  note_text: z.string(),
  created_by: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const BrandWishlistSchema = z.object({
  id: z.number(),
  brand_id: z.number(),
  request_title: z.string(),
  platform: z.string().nullable(),
  country: z.string().nullable(),
  min_followers: z.number().nullable(),
  max_followers: z.number().nullable(),
  halal_requirement: z.string().nullable(),
  budget_range: z.string().nullable(),
  additional_requirements: z.string().nullable(),
  status: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type Brand = z.infer<typeof BrandSchema>;
export type Influencer = z.infer<typeof InfluencerSchema>;
export type Campaign = z.infer<typeof CampaignSchema>;
export type CampaignInfluencer = z.infer<typeof CampaignInfluencerSchema>;
export type Payment = z.infer<typeof PaymentSchema>;
export type Notification = z.infer<typeof NotificationSchema>;
export type DeliverableTracking = z.infer<typeof DeliverableTrackingSchema>;
export type ContractTemplate = z.infer<typeof ContractTemplateSchema>;
export type HalalCertificate = z.infer<typeof HalalCertificateSchema>;
export type BrandFeedback = z.infer<typeof BrandFeedbackSchema>;
export type MediaLibrary = z.infer<typeof MediaLibrarySchema>;
export type ActivityNote = z.infer<typeof ActivityNoteSchema>;
export type BrandWishlist = z.infer<typeof BrandWishlistSchema>;

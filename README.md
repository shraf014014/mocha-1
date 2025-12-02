# Yastafen - Halal Food Influencer Platform

A comprehensive influencer-brand middleman platform designed for the UK/US halal food niche.

## Overview

Yastafen connects halal food brands with authentic influencers, streamlining campaign management, performance tracking, and payment workflows.

## Features

### Core Functionality
- **Brand Management**: Track halal food brands with certification status, budget ranges, and contact information
- **Influencer Network**: Manage influencers across Instagram, TikTok, YouTube with engagement metrics
- **Campaign Management**: Create and monitor campaigns with automatic fee calculations
- **Shortlist Workflow**: Admin selects influencers → sends to brand → brand approves/rejects
- **Contract Tracking**: Simple in-app contract status management
- **Payment Management**: Track brand payments and influencer payouts
- **Analytics Dashboard**: View KPIs including total spend, agency fees, engagement rates, CPM/CPE

### Database Schema

#### 1. Brands Table
- **ID Fields**: `id` (auto-increment), `brand_id` (BR-0001 format)
- **Contact**: `contact_name`, `contact_email`, `contact_phone`
- **Details**: `name`, `country`, `category`, `halal_status`, `budget_range`
- **Status**: `onboarding_status`, `notes`
- **Timestamps**: `created_at`, `updated_at`

#### 2. Influencers Table
- **ID Fields**: `id` (auto-increment), `influencer_id` (IF-0001 format)
- **Profile**: `name`, `handle`, `platform`, `country`
- **Stats**: `followers`, `avg_likes`, `avg_comments`, `avg_shares`
- **Rates**: `rate_per_post`, `halal_affiliation`
- **Auto Calculated**: Engagement Rate (ER%), Cost Per Engagement (CPE)
- **Timestamps**: `created_at`, `updated_at`

#### 3. Campaigns Table
- **ID Fields**: `id` (auto-increment), `campaign_id` (CP-0001 format)
- **Relation**: `brand_id` (foreign key to brands)
- **Details**: `name`, `start_date`, `end_date`, `campaign_type`, `market`
- **Budget**: `total_budget`, `agency_fee_percent`
- **Auto Calculated**: `agency_fee_usd` (total_budget * agency_fee_percent / 100), `influencer_budget` (total_budget - agency_fee)
- **Status**: `status` (draft, planning, active, completed, cancelled)
- **Timestamps**: `created_at`, `updated_at`

#### 4. Campaign_Influencers Table (Junction)
- **Relations**: `campaign_id`, `influencer_id`
- **Deliverables**: `deliverable`, `rate`
- **Performance**: `impressions`, `engagements`, `link_clicks`, `proof_url`
- **Workflow**: `shortlist_status`, `contract_status`, `payment_status`
- **Auto Calculated**: Actual ER% (engagements/impressions * 100), CPM (rate/impressions * 1000), CPE (rate/engagements)
- **Timestamps**: `created_at`, `updated_at`

#### 5. Payments Table
- **ID Fields**: `id` (auto-increment), `transaction_id` (TX-0001 format)
- **Details**: `payment_date`, `payment_type` (brand_payment, influencer_payout)
- **Relations**: `related_id`, `counterparty`
- **Amount**: `amount`, `currency`, `fx_rate`
- **Status**: `status` (pending, processing, completed, failed)
- **Timestamps**: `created_at`, `updated_at`

#### 6. Content_Calendar Table
- **Schedule**: `content_date`, `platform`, `content_type`
- **Relations**: `campaign_id`, `influencer_id`
- **Status**: `status` (scheduled, published, cancelled)
- **Timestamps**: `created_at`, `updated_at`

#### 7. Settings Table
- **Dropdown Lists**: Countries, Platforms, Halal Statuses, Campaign Types, Categories, Budget Ranges
- **Structure**: `setting_key`, `setting_value`, `category`

### Key Relationships

- **Brands → Campaigns**: One-to-many (one brand can have multiple campaigns)
- **Campaigns → Campaign_Influencers**: One-to-many (one campaign has multiple influencers)
- **Influencers → Campaign_Influencers**: One-to-many (one influencer can be in multiple campaigns)
- **Campaigns → Payments**: One-to-many (one campaign can have multiple payment transactions)

### Workflows

#### Shortlist Workflow
1. Admin selects influencers for a campaign
2. System creates campaign_influencers records with `shortlist_status: 'pending'`
3. Admin sends shortlist to brand (`shortlist_status: 'sent'`)
4. Brand reviews and approves/rejects each influencer
5. Status updates to 'approved' or 'rejected'

#### Contract Workflow
1. Once shortlist approved, admin sends contract (`contract_status: 'sent'`)
2. Brand and influencer review and accept
3. Status updates to 'signed'
4. Auto-creates contract record with timestamp

#### Payment Workflow
1. Admin records brand payment (brand_payment type)
2. Tracks in Payments table with status progression
3. Admin records influencer payouts (influencer_payout type)
4. Updates `payment_status` in campaign_influencers table

### KPI Calculations

- **Total Campaigns**: COUNT of campaigns
- **Total Spend**: SUM of campaign total_budget where status != 'cancelled'
- **Agency Fees**: SUM of (total_budget * agency_fee_percent / 100) where status != 'cancelled'
- **Influencer Budget**: Total Spend - Agency Fees
- **Avg Engagement Rate**: AVG of (engagements / impressions * 100) from campaign_influencers
- **Avg CPM**: AVG of (rate / impressions * 1000) from campaign_influencers
- **Avg CPE**: AVG of (rate / engagements) from campaign_influencers

### Demo Data

The application includes 2 sample rows per table:
- 2 Brands: Saffron Delights Ltd (UK), Pure Eats America (US)
- 2 Influencers: Amira Hassan (@amirahalaleats, Instagram), Yusuf Rahman (@halalfoodie_yusuf, TikTok)
- 2 Campaigns: Saffron Delights US Launch, Pure Eats Ramadan Campaign
- Campaign influencer relationships with performance metrics
- Payment transactions showing brand payments and influencer payouts
- Scheduled content calendar entries

### Technology Stack

- **Frontend**: React, TypeScript, TailwindCSS, React Router
- **Backend**: Hono, Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **Authentication**: Mocha Users Service (Google OAuth)
- **Icons**: Lucide React

### Role-Based Access

The platform supports three user roles:
- **Admin**: Full access to all features, manage brands, influencers, and campaigns
- **Brand**: View own campaigns, approve/reject shortlists
- **Influencer**: View own opportunities, accept contracts

### Getting Started

1. Sign in with Google OAuth
2. Admin creates brands and adds influencers to the platform
3. Create campaigns and set budgets
4. Add influencers to campaigns (shortlist workflow)
5. Track performance metrics and manage payments
6. View analytics on the dashboard

### Export Capabilities

All data can be exported via the API endpoints:
- GET `/api/brands` - Export all brands
- GET `/api/influencers` - Export all influencers
- GET `/api/campaigns` - Export all campaigns
- GET `/api/payments` - Export all payments

Data follows exact column naming conventions for CSV/Google Sheets compatibility.

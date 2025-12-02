import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { ArrowLeft, Plus, Loader2, CheckCircle, XCircle, Clock, Eye, Heart, MousePointerClick, MessageSquare, FileCheck, Upload, Star } from "lucide-react";
import { useUserRole } from "@/react-app/hooks/useUserRole";

interface CampaignInfluencer {
  id: number;
  campaign_id: number;
  influencer_id: number;
  deliverable: string | null;
  rate: number;
  impressions: number;
  engagements: number;
  link_clicks: number;
  proof_url: string | null;
  payment_status: string;
  shortlist_status: string;
  contract_status: string;
  name: string;
  handle: string;
  platform: string;
}

interface ActivityNote {
  id: number;
  note_type: string;
  note_text: string;
  created_by: string;
  created_at: string;
}

interface Deliverable {
  id: number;
  campaign_influencer_id: number;
  deliverable_name: string;
  status: string;
  proof_link: string | null;
  internal_notes: string | null;
  influencer_name: string;
  submitted_at: string | null;
  approved_at: string | null;
}

interface Campaign {
  id: number;
  campaign_id: string;
  brand_id: number;
  name: string;
  brand_name: string;
  start_date: string | null;
  end_date: string | null;
  campaign_type: string | null;
  market: string | null;
  total_budget: number;
  agency_fee_percent: number;
  status: string;
  influencers: CampaignInfluencer[];
}

interface Influencer {
  id: number;
  name: string;
  handle: string;
  platform: string;
  rate_per_post: number;
}

export default function CampaignDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const { canSeeBudgets, isAdmin } = useUserRole();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [deliverables, setDeliverables] = useState<Deliverable[]>([]);
  const [activityNotes, setActivityNotes] = useState<ActivityNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [selectedInfluencer, setSelectedInfluencer] = useState("");
  const [deliverable, setDeliverable] = useState("");
  const [selectedInfluencerForFeedback, setSelectedInfluencerForFeedback] = useState<CampaignInfluencer | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "deliverables" | "notes">("overview");
  const [noteForm, setNoteForm] = useState({ note_type: "", note_text: "" });
  const [feedbackForm, setFeedbackForm] = useState({ rating: 5, comment: "", would_recommend: true });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [campaignRes, influencersRes, deliverablesRes, notesRes] = await Promise.all([
          fetch(`/api/campaigns/${id}`),
          fetch("/api/influencers"),
          fetch(`/api/deliverables/campaign/${id}`),
          fetch(`/api/notes/campaign/${id}`),
        ]);
        const campaignData = await campaignRes.json();
        const influencersData = await influencersRes.json();
        const deliverablesData = await deliverablesRes.json();
        const notesData = await notesRes.json();
        setCampaign(campaignData);
        setInfluencers(influencersData);
        setDeliverables(deliverablesData);
        setActivityNotes(notesData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user && id) {
      fetchData();
    }
  }, [user, id]);

  const handleAddInfluencer = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const influencer = influencers.find((i) => i.id === parseInt(selectedInfluencer));
      if (!influencer) return;

      await fetch(`/api/campaigns/${id}/influencers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          influencer_id: influencer.id,
          deliverable,
          rate: influencer.rate_per_post,
        }),
      });

      setShowAddModal(false);
      setSelectedInfluencer("");
      setDeliverable("");
      
      const campaignRes = await fetch(`/api/campaigns/${id}`);
      setCampaign(await campaignRes.json());
    } catch (error) {
      console.error("Failed to add influencer:", error);
    }
  };

  const handleStatusChange = async (
    influencerId: number,
    statusType: "shortlist_status" | "contract_status" | "payment_status",
    newStatus: string
  ) => {
    try {
      await fetch(`/api/campaigns/${id}/influencers/${influencerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [statusType]: newStatus }),
      });

      const campaignRes = await fetch(`/api/campaigns/${id}`);
      setCampaign(await campaignRes.json());
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
      case "signed":
      case "paid":
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case "rejected":
      case "cancelled":
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <Clock className="w-4 h-4 text-yellow-600" />;
    }
  };

  const calculateMetrics = (influencer: CampaignInfluencer) => {
    const er = influencer.impressions > 0 ? ((influencer.engagements / influencer.impressions) * 100).toFixed(2) : "0.00";
    const cpm = influencer.impressions > 0 ? ((influencer.rate / influencer.impressions) * 1000).toFixed(2) : "0.00";
    const cpe = influencer.engagements > 0 ? (influencer.rate / influencer.engagements).toFixed(2) : "0.00";
    return { er, cpm, cpe };
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch("/api/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity_type: "campaign",
          entity_id: id,
          ...noteForm,
        }),
      });

      setShowNotesModal(false);
      setNoteForm({ note_type: "", note_text: "" });
      
      const notesRes = await fetch(`/api/notes/campaign/${id}`);
      setActivityNotes(await notesRes.json());
    } catch (error) {
      console.error("Failed to add note:", error);
    }
  };

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInfluencerForFeedback || !campaign) return;

    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          campaign_id: campaign.id,
          influencer_id: selectedInfluencerForFeedback.influencer_id,
          brand_id: campaign.brand_id,
          ...feedbackForm,
        }),
      });

      setShowFeedbackModal(false);
      setSelectedInfluencerForFeedback(null);
      setFeedbackForm({ rating: 5, comment: "", would_recommend: true });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
    }
  };

  const getDeliverableStatusColor = (status: string) => {
    switch (status) {
      case "approved":
      case "posted":
        return "bg-green-100 text-green-700";
      case "submitted":
        return "bg-blue-100 text-blue-700";
      case "revision_needed":
        return "bg-yellow-100 text-yellow-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  if (isPending || !user || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  if (!campaign) {
    return (
      <Layout>
        <div className="text-center py-12">
          <p className="text-gray-600">Campaign not found</p>
        </div>
      </Layout>
    );
  }

  const agencyFee = (campaign.total_budget * campaign.agency_fee_percent) / 100;
  const influencerBudget = campaign.total_budget - agencyFee;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <button
          onClick={() => navigate("/campaigns")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Campaigns
        </button>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 border border-emerald-100 shadow-sm mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{campaign.name}</h1>
              <p className="text-gray-600">{campaign.brand_name}</p>
            </div>
            <span className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-medium">
              {campaign.campaign_id}
            </span>
          </div>

          {canSeeBudgets && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">${campaign.total_budget.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Agency Fee ({campaign.agency_fee_percent}%)</p>
                <p className="text-2xl font-bold text-emerald-600">${agencyFee.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Influencer Budget</p>
                <p className="text-2xl font-bold text-gray-900">${influencerBudget.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Campaign Type</p>
                <p className="text-lg font-semibold text-gray-900">{campaign.campaign_type || "N/A"}</p>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mb-6 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-6 py-3 font-semibold transition-all ${
              activeTab === "overview"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("deliverables")}
            className={`px-6 py-3 font-semibold transition-all flex items-center gap-2 ${
              activeTab === "deliverables"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <FileCheck className="w-4 h-4" />
            Deliverables ({deliverables.length})
          </button>
          <button
            onClick={() => setActiveTab("notes")}
            className={`px-6 py-3 font-semibold transition-all flex items-center gap-2 ${
              activeTab === "notes"
                ? "text-emerald-600 border-b-2 border-emerald-600"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            Activity Notes ({activityNotes.length})
          </button>
        </div>

        {activeTab === "overview" && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Campaign Influencers</h2>
              {isAdmin && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
                >
                  <Plus className="w-5 h-5" />
                  Add Influencer
                </button>
              )}
            </div>

            {campaign.influencers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <p className="text-gray-600 mb-4">No influencers added yet</p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Add Your First Influencer
            </button>
          </div>
          ) : (
            <div className="space-y-4">
            {campaign.influencers.map((influencer) => {
              const metrics = calculateMetrics(influencer);
              return (
                <div
                  key={influencer.id}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{influencer.name}</h3>
                      <p className="text-sm text-gray-600">{influencer.handle} • {influencer.platform}</p>
                      {influencer.deliverable && (
                        <p className="text-sm text-gray-500 mt-1">{influencer.deliverable}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Rate</p>
                      <p className="text-xl font-bold text-gray-900">${influencer.rate.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-4 pb-4 border-b border-gray-100">
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        <Eye className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-500">Impressions</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">{influencer.impressions.toLocaleString()}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        <Heart className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-500">Engagements</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">{influencer.engagements.toLocaleString()}</p>
                    </div>
                    <div>
                      <div className="flex items-center gap-1 mb-1">
                        <MousePointerClick className="w-3 h-3 text-gray-400" />
                        <p className="text-xs text-gray-500">Clicks</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-900">{influencer.link_clicks.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">ER%</p>
                      <p className="text-sm font-semibold text-emerald-600">{metrics.er}%</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">CPM</p>
                      <p className="text-sm font-semibold text-gray-900">${metrics.cpm}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">CPE</p>
                      <p className="text-sm font-semibold text-gray-900">${metrics.cpe}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Shortlist Status</p>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(influencer.shortlist_status)}
                        <select
                          value={influencer.shortlist_status}
                          onChange={(e) => handleStatusChange(influencer.influencer_id, "shortlist_status", e.target.value)}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                          disabled={!isAdmin}
                        >
                          <option value="pending">Pending</option>
                          <option value="sent">Sent</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Contract Status</p>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(influencer.contract_status)}
                        <select
                          value={influencer.contract_status}
                          onChange={(e) => handleStatusChange(influencer.influencer_id, "contract_status", e.target.value)}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                          disabled={!isAdmin}
                        >
                          <option value="pending">Pending</option>
                          <option value="sent">Sent</option>
                          <option value="signed">Signed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Payment Status</p>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(influencer.payment_status)}
                        <select
                          value={influencer.payment_status}
                          onChange={(e) => handleStatusChange(influencer.influencer_id, "payment_status", e.target.value)}
                          className="flex-1 px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none"
                          disabled={!canSeeBudgets}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="paid">Paid</option>
                          <option value="failed">Failed</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {isAdmin && influencer.contract_status === 'signed' && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => {
                          setSelectedInfluencerForFeedback(influencer);
                          setShowFeedbackModal(true);
                        }}
                        className="flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-700 rounded-lg text-sm font-medium hover:bg-yellow-200 transition-colors"
                      >
                        <Star className="w-4 h-4" />
                        Submit Brand Feedback
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            </div>
          )}
          </div>
        )}

        {activeTab === "deliverables" && (
          <div className="space-y-4">

            {deliverables.length === 0 ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
                <FileCheck className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No deliverables tracked yet</p>
              </div>
            ) : (
              deliverables.map((d) => (
                <div
                  key={d.id}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{d.deliverable_name}</h3>
                      <p className="text-sm text-gray-600">{d.influencer_name}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getDeliverableStatusColor(d.status)}`}>
                      {d.status.replace("_", " ")}
                    </span>
                  </div>

                  {d.proof_link && (
                    <a
                      href={d.proof_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium hover:bg-blue-200 transition-colors mb-3"
                    >
                      <Upload className="w-4 h-4" />
                      View Proof
                    </a>
                  )}

                  {d.internal_notes && (
                    <div className="p-3 bg-gray-50 rounded-lg mb-3">
                      <p className="text-xs text-gray-500 mb-1">Internal Notes</p>
                      <p className="text-sm text-gray-700">{d.internal_notes}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 text-xs text-gray-500">
                    {d.submitted_at && (
                      <div>
                        <p className="mb-1">Submitted</p>
                        <p className="font-medium text-gray-900">
                          {new Date(d.submitted_at).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                    {d.approved_at && (
                      <div>
                        <p className="mb-1">Approved</p>
                        <p className="font-medium text-gray-900">
                          {new Date(d.approved_at).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === "notes" && (
          <div className="space-y-4">
            <div className="flex justify-end mb-4">
              {isAdmin && (
                <button
                  onClick={() => setShowNotesModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  <Plus className="w-5 h-5" />
                  Add Note
                </button>
              )}
            </div>

            {activityNotes.length === 0 ? (
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
                <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No activity notes yet</p>
              </div>
            ) : (
              activityNotes.map((note) => (
                <div
                  key={note.id}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                      {note.note_type}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(note.created_at).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-900 mb-2">{note.note_text}</p>
                  <p className="text-xs text-gray-500">by {note.created_by}</p>
                </div>
              ))
            )}
          </div>
        )}

        {/* Add Note Modal */}
        {showNotesModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Activity Note</h2>
              
              <form onSubmit={handleAddNote} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note Type *
                  </label>
                  <select
                    required
                    value={noteForm.note_type}
                    onChange={(e) => setNoteForm({ ...noteForm, note_type: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  >
                    <option value="">Select Type</option>
                    <option value="Call">Call</option>
                    <option value="Email">Email</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Update">Update</option>
                    <option value="Issue">Issue</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Note *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={noteForm.note_text}
                    onChange={(e) => setNoteForm({ ...noteForm, note_text: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Add Note
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNotesModal(false)}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Feedback Modal */}
        {showFeedbackModal && selectedInfluencerForFeedback && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Brand Feedback</h2>
              <p className="text-sm text-gray-600 mb-4">For: {selectedInfluencerForFeedback.name}</p>
              
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating (1-5) *
                  </label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setFeedbackForm({ ...feedbackForm, rating })}
                        className={`w-12 h-12 rounded-lg font-bold transition-all ${
                          feedbackForm.rating >= rating
                            ? 'bg-yellow-500 text-white'
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {rating}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comment
                  </label>
                  <textarea
                    rows={3}
                    value={feedbackForm.comment}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, comment: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="would_recommend"
                    checked={feedbackForm.would_recommend}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, would_recommend: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label htmlFor="would_recommend" className="text-sm font-medium text-gray-700">
                    Would recommend for future campaigns
                  </label>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Submit Feedback
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFeedbackModal(false);
                      setSelectedInfluencerForFeedback(null);
                    }}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Influencer Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Influencer to Campaign</h2>
              
              <form onSubmit={handleAddInfluencer} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Influencer *
                  </label>
                  <select
                    required
                    value={selectedInfluencer}
                    onChange={(e) => setSelectedInfluencer(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  >
                    <option value="">Choose an influencer</option>
                    {influencers.map((inf) => (
                      <option key={inf.id} value={inf.id}>
                        {inf.name} ({inf.handle}) - ${inf.rate_per_post}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Deliverable
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 3 Instagram posts + 2 stories"
                    value={deliverable}
                    onChange={(e) => setDeliverable(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Add to Campaign
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { Plus, Megaphone, Loader2, Calendar, DollarSign, Download, Copy } from "lucide-react";
import { useUserRole } from "@/react-app/hooks/useUserRole";

interface Campaign {
  id: number;
  campaign_id: string;
  brand_id: number;
  name: string;
  start_date: string | null;
  end_date: string | null;
  campaign_type: string | null;
  market: string | null;
  total_budget: number;
  agency_fee_percent: number;
  status: string;
  brand_name: string;
}

interface Brand {
  id: number;
  name: string;
}

export default function Campaigns() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const { canSeeBudgets } = useUserRole();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    brand_id: "",
    name: "",
    start_date: "",
    end_date: "",
    campaign_type: "",
    market: "",
    total_budget: "",
    agency_fee_percent: "15",
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [campaignsRes, brandsRes] = await Promise.all([
          fetch("/api/campaigns"),
          fetch("/api/brands"),
        ]);
        const campaignsData = await campaignsRes.json();
        const brandsData = await brandsRes.json();
        setCampaigns(campaignsData);
        setBrands(brandsData);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          brand_id: parseInt(formData.brand_id),
          total_budget: parseFloat(formData.total_budget) || 0,
          agency_fee_percent: parseFloat(formData.agency_fee_percent) || 15,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setShowModal(false);
        setFormData({
          brand_id: "",
          name: "",
          start_date: "",
          end_date: "",
          campaign_type: "",
          market: "",
          total_budget: "",
          agency_fee_percent: "15",
        });
        navigate(`/campaigns/${result.id}`);
      }
    } catch (error) {
      console.error("Failed to create campaign:", error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700";
      case "planning":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-gray-100 text-gray-700";
      case "cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const handleExport = async () => {
    try {
      const response = await fetch("/api/campaigns/export");
      const data = await response.json();
      
      const csv = [
        Object.keys(data[0]).join(","),
        ...data.map((row: any) => Object.values(row).map(v => `"${v}"`).join(","))
      ].join("\n");
      
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `campaigns-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } catch (error) {
      console.error("Failed to export campaigns:", error);
    }
  };

  const handleClone = async (campaignId: number) => {
    try {
      const response = await fetch(`/api/campaigns/${campaignId}/clone`, {
        method: "POST",
      });
      
      if (response.ok) {
        const result = await response.json();
        navigate(`/campaigns/${result.id}`);
      }
    } catch (error) {
      console.error("Failed to clone campaign:", error);
    }
  };

  if (isPending || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Campaigns</h1>
            <p className="text-gray-600">Manage your influencer marketing campaigns</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-6 py-3 bg-white border border-emerald-200 text-emerald-700 rounded-xl font-semibold hover:bg-emerald-50 transition-all"
            >
              <Download className="w-5 h-5" />
              Export CSV
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Campaign
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : campaigns.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No campaigns yet</h3>
            <p className="text-gray-600 mb-6">Create your first campaign to get started</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Create Your First Campaign
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {campaigns.map((campaign) => {
              const agencyFee = (campaign.total_budget * campaign.agency_fee_percent) / 100;
              const influencerBudget = campaign.total_budget - agencyFee;

              return (
                <div
                  key={campaign.id}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1 cursor-pointer" onClick={() => navigate(`/campaigns/${campaign.id}`)}>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{campaign.name}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          {campaign.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{campaign.brand_name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleClone(campaign.id);
                        }}
                        className="p-2 hover:bg-emerald-100 rounded-lg transition-colors"
                        title="Clone Campaign"
                      >
                        <Copy className="w-4 h-4 text-emerald-700" />
                      </button>
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium">
                        {campaign.campaign_id}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                    {campaign.start_date && (
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(campaign.start_date).toLocaleDateString()} -{" "}
                          {campaign.end_date ? new Date(campaign.end_date).toLocaleDateString() : "Ongoing"}
                        </span>
                      </div>
                    )}
                    {campaign.campaign_type && (
                      <div className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium w-fit">
                        {campaign.campaign_type}
                      </div>
                    )}
                    {campaign.market && (
                      <div className="px-3 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium w-fit">
                        {campaign.market}
                      </div>
                    )}
                  </div>

                  {canSeeBudgets && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Total Budget</p>
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4 text-gray-700" />
                          <p className="text-lg font-bold text-gray-900">
                            {campaign.total_budget.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Agency Fee ({campaign.agency_fee_percent}%)</p>
                        <p className="text-lg font-semibold text-emerald-600">
                          ${agencyFee.toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Influencer Budget</p>
                        <p className="text-lg font-semibold text-gray-900">
                          ${influencerBudget.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Create Campaign Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Create New Campaign</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand *
                  </label>
                  <select
                    required
                    value={formData.brand_id}
                    onChange={(e) => setFormData({ ...formData, brand_id: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  >
                    <option value="">Select Brand</option>
                    {brands.map((brand) => (
                      <option key={brand.id} value={brand.id}>
                        {brand.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Campaign Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Start Date
                    </label>
                    <input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Campaign Type
                    </label>
                    <select
                      value={formData.campaign_type}
                      onChange={(e) => setFormData({ ...formData, campaign_type: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    >
                      <option value="">Select Type</option>
                      <option value="Product Launch">Product Launch</option>
                      <option value="Brand Awareness">Brand Awareness</option>
                      <option value="Seasonal">Seasonal</option>
                      <option value="Event">Event</option>
                      <option value="Ongoing Partnership">Ongoing Partnership</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Market
                    </label>
                    <select
                      value={formData.market}
                      onChange={(e) => setFormData({ ...formData, market: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    >
                      <option value="">Select Market</option>
                      <option value="UK">UK</option>
                      <option value="US">US</option>
                      <option value="UK & US">UK & US</option>
                      <option value="Global">Global</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Total Budget ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.total_budget}
                      onChange={(e) => setFormData({ ...formData, total_budget: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Agency Fee (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={formData.agency_fee_percent}
                      onChange={(e) => setFormData({ ...formData, agency_fee_percent: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Create Campaign
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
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

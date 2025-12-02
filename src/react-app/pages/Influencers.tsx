import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { Plus, Users, Loader2, Instagram, TrendingUp, GitCompare } from "lucide-react";
import type { Influencer } from "@/shared/types";

export default function Influencers() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [influencers, setInfluencers] = useState<Influencer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedForComparison, setSelectedForComparison] = useState<number[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    handle: "",
    platform: "",
    country: "",
    followers: "",
    avg_likes: "",
    avg_comments: "",
    avg_shares: "",
    rate_per_post: "",
    halal_affiliation: "",
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchInfluencers = async () => {
      try {
        const response = await fetch("/api/influencers");
        const data = await response.json();
        setInfluencers(data);
      } catch (error) {
        console.error("Failed to fetch influencers:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchInfluencers();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/influencers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          followers: parseInt(formData.followers) || 0,
          avg_likes: parseInt(formData.avg_likes) || 0,
          avg_comments: parseInt(formData.avg_comments) || 0,
          avg_shares: parseInt(formData.avg_shares) || 0,
          rate_per_post: parseFloat(formData.rate_per_post) || 0,
        }),
      });

      if (response.ok) {
        setShowModal(false);
        setFormData({
          name: "",
          handle: "",
          platform: "",
          country: "",
          followers: "",
          avg_likes: "",
          avg_comments: "",
          avg_shares: "",
          rate_per_post: "",
          halal_affiliation: "",
        });
        const updatedInfluencers = await fetch("/api/influencers");
        setInfluencers(await updatedInfluencers.json());
      }
    } catch (error) {
      console.error("Failed to create influencer:", error);
    }
  };

  const calculateEngagementRate = (influencer: Influencer) => {
    if (influencer.followers === 0) return 0;
    const totalEngagement = influencer.avg_likes + influencer.avg_comments + influencer.avg_shares;
    return ((totalEngagement / influencer.followers) * 100).toFixed(2);
  };

  const toggleComparison = (id: number) => {
    if (selectedForComparison.includes(id)) {
      setSelectedForComparison(selectedForComparison.filter(i => i !== id));
    } else {
      if (selectedForComparison.length < 4) {
        setSelectedForComparison([...selectedForComparison, id]);
      }
    }
  };

  const handleCompare = () => {
    if (selectedForComparison.length >= 2) {
      navigate(`/influencers/compare?ids=${selectedForComparison.join(',')}`);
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Influencers</h1>
            <p className="text-gray-600">Manage your network of halal food influencers</p>
          </div>
          <div className="flex gap-3">
            {selectedForComparison.length >= 2 && (
              <button
                onClick={handleCompare}
                className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
              >
                <GitCompare className="w-5 h-5" />
                Compare ({selectedForComparison.length})
              </button>
            )}
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              Add Influencer
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : influencers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No influencers yet</h3>
            <p className="text-gray-600 mb-6">Get started by adding your first influencer</p>
            <button
              onClick={() => setShowModal(true)}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Add Your First Influencer
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {influencers.map((influencer) => (
              <div
                key={influencer.id}
                className={`bg-white/80 backdrop-blur-sm rounded-2xl p-6 border transition-all ${
                  selectedForComparison.includes(influencer.id)
                    ? 'border-purple-500 shadow-lg ring-2 ring-purple-200'
                    : 'border-emerald-100 shadow-sm hover:shadow-md'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                      <Instagram className="w-6 h-6 text-white" />
                    </div>
                    <input
                      type="checkbox"
                      checked={selectedForComparison.includes(influencer.id)}
                      onChange={() => toggleComparison(influencer.id)}
                      className="w-5 h-5 rounded border-gray-300 text-purple-600 focus:ring-purple-500 cursor-pointer"
                    />
                  </div>
                  <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                    {influencer.influencer_id}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-1">{influencer.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{influencer.handle}</p>

                <div className="flex items-center gap-4 mb-4 pb-4 border-b border-gray-100">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Followers</p>
                    <p className="text-sm font-semibold text-gray-900">
                      {(influencer.followers / 1000).toFixed(1)}k
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Engagement</p>
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-emerald-600" />
                      <p className="text-sm font-semibold text-gray-900">
                        {calculateEngagementRate(influencer)}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-medium">
                    {influencer.platform}
                  </span>
                  {influencer.halal_affiliation && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
                      {influencer.halal_affiliation}
                    </span>
                  )}
                  {influencer.country && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-medium">
                      {influencer.country}
                    </span>
                  )}
                </div>

                <p className="text-sm font-semibold text-gray-900">
                  ${influencer.rate_per_post.toLocaleString()} per post
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Add Influencer Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Add New Influencer</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Handle *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="@username"
                      value={formData.handle}
                      onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Platform *
                    </label>
                    <select
                      required
                      value={formData.platform}
                      onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    >
                      <option value="">Select Platform</option>
                      <option value="Instagram">Instagram</option>
                      <option value="TikTok">TikTok</option>
                      <option value="YouTube">YouTube</option>
                      <option value="Twitter/X">Twitter/X</option>
                      <option value="Facebook">Facebook</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    >
                      <option value="">Select Country</option>
                      <option value="UK">UK</option>
                      <option value="US">US</option>
                      <option value="UAE">UAE</option>
                      <option value="Saudi Arabia">Saudi Arabia</option>
                      <option value="Malaysia">Malaysia</option>
                      <option value="Indonesia">Indonesia</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Followers
                    </label>
                    <input
                      type="number"
                      value={formData.followers}
                      onChange={(e) => setFormData({ ...formData, followers: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rate per Post ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.rate_per_post}
                      onChange={(e) => setFormData({ ...formData, rate_per_post: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Avg Likes
                    </label>
                    <input
                      type="number"
                      value={formData.avg_likes}
                      onChange={(e) => setFormData({ ...formData, avg_likes: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Avg Comments
                    </label>
                    <input
                      type="number"
                      value={formData.avg_comments}
                      onChange={(e) => setFormData({ ...formData, avg_comments: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Avg Shares
                    </label>
                    <input
                      type="number"
                      value={formData.avg_shares}
                      onChange={(e) => setFormData({ ...formData, avg_shares: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Halal Affiliation
                  </label>
                  <select
                    value={formData.halal_affiliation}
                    onChange={(e) => setFormData({ ...formData, halal_affiliation: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  >
                    <option value="">Select Status</option>
                    <option value="Halal Certified">Halal Certified</option>
                    <option value="Halal Compatible">Halal Compatible</option>
                    <option value="Vegan">Vegan</option>
                    <option value="Unknown">Unknown</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Create Influencer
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

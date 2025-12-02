import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { Star, Plus, Loader2 } from "lucide-react";
import { useUserRole } from "@/react-app/hooks/useUserRole";

interface Wishlist {
  id: number;
  brand_id: number;
  brand_name: string;
  request_title: string;
  platform: string | null;
  country: string | null;
  min_followers: number | null;
  max_followers: number | null;
  halal_requirement: string | null;
  budget_range: string | null;
  additional_requirements: string | null;
  status: string;
  created_at: string;
}

interface Brand {
  id: number;
  name: string;
}

export default function Wishlists() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const { isAdmin, isBrand, userRole } = useUserRole();
  const [wishlists, setWishlists] = useState<Wishlist[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    brand_id: "",
    request_title: "",
    platform: "",
    country: "",
    min_followers: "",
    max_followers: "",
    halal_requirement: "",
    budget_range: "",
    additional_requirements: "",
  });

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [wishlistsRes, brandsRes] = await Promise.all([
          fetch("/api/wishlists"),
          fetch("/api/brands"),
        ]);
        const wishlistsData = await wishlistsRes.json();
        const brandsData = await brandsRes.json();
        setWishlists(wishlistsData);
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
      await fetch("/api/wishlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          brand_id: isBrand && userRole?.related_entity_id 
            ? userRole.related_entity_id 
            : parseInt(formData.brand_id),
          min_followers: formData.min_followers ? parseInt(formData.min_followers) : null,
          max_followers: formData.max_followers ? parseInt(formData.max_followers) : null,
        }),
      });

      setShowModal(false);
      setFormData({
        brand_id: "",
        request_title: "",
        platform: "",
        country: "",
        min_followers: "",
        max_followers: "",
        halal_requirement: "",
        budget_range: "",
        additional_requirements: "",
      });
      
      const updatedWishlists = await fetch("/api/wishlists");
      setWishlists(await updatedWishlists.json());
    } catch (error) {
      console.error("Failed to create wishlist:", error);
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Influencer Wishlists</h1>
            <p className="text-gray-600">Brand requests for specific influencer types</p>
          </div>
          {(isAdmin || isBrand) && (
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105"
            >
              <Plus className="w-5 h-5" />
              New Request
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : wishlists.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No wishlist requests yet</h3>
            <p className="text-gray-600 mb-6">Brands can request specific influencer types</p>
            {(isAdmin || isBrand) && (
              <button
                onClick={() => setShowModal(true)}
                className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
              >
                Create Your First Request
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {wishlists.map((wishlist) => (
              <div
                key={wishlist.id}
                className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Star className="w-5 h-5 text-yellow-500" />
                      <h3 className="text-lg font-bold text-gray-900">{wishlist.request_title}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        wishlist.status === 'fulfilled' ? 'bg-green-100 text-green-700' :
                        wishlist.status === 'in_progress' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {wishlist.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{wishlist.brand_name}</p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                      {wishlist.platform && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Platform</p>
                          <p className="text-sm font-medium text-gray-900">{wishlist.platform}</p>
                        </div>
                      )}
                      {wishlist.country && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Country</p>
                          <p className="text-sm font-medium text-gray-900">{wishlist.country}</p>
                        </div>
                      )}
                      {(wishlist.min_followers || wishlist.max_followers) && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Follower Range</p>
                          <p className="text-sm font-medium text-gray-900">
                            {wishlist.min_followers?.toLocaleString() || '0'} - {wishlist.max_followers?.toLocaleString() || '∞'}
                          </p>
                        </div>
                      )}
                      {wishlist.budget_range && (
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Budget Range</p>
                          <p className="text-sm font-medium text-gray-900">{wishlist.budget_range}</p>
                        </div>
                      )}
                    </div>
                    
                    {wishlist.halal_requirement && (
                      <div className="mt-4">
                        <span className="px-3 py-1 bg-green-100 text-green-700 rounded-lg text-xs font-medium">
                          {wishlist.halal_requirement}
                        </span>
                      </div>
                    )}
                    
                    {wishlist.additional_requirements && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-xs text-gray-500 mb-1">Additional Requirements</p>
                        <p className="text-sm text-gray-700">{wishlist.additional_requirements}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create Wishlist Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">New Influencer Request</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {isAdmin && (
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
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Request Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., UK-based food bloggers with strong halal audience"
                    value={formData.request_title}
                    onChange={(e) => setFormData({ ...formData, request_title: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Platform
                    </label>
                    <select
                      value={formData.platform}
                      onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    >
                      <option value="">Any Platform</option>
                      <option value="Instagram">Instagram</option>
                      <option value="TikTok">TikTok</option>
                      <option value="YouTube">YouTube</option>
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
                      <option value="">Any Country</option>
                      <option value="UK">UK</option>
                      <option value="US">US</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Min Followers
                    </label>
                    <input
                      type="number"
                      placeholder="50000"
                      value={formData.min_followers}
                      onChange={(e) => setFormData({ ...formData, min_followers: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Max Followers
                    </label>
                    <input
                      type="number"
                      placeholder="150000"
                      value={formData.max_followers}
                      onChange={(e) => setFormData({ ...formData, max_followers: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Halal Requirement
                  </label>
                  <select
                    value={formData.halal_requirement}
                    onChange={(e) => setFormData({ ...formData, halal_requirement: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  >
                    <option value="">No specific requirement</option>
                    <option value="Halal Certified">Halal Certified</option>
                    <option value="Strong Halal Audience">Strong Halal Audience</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Budget Range
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., $500-$1000 per post"
                    value={formData.budget_range}
                    onChange={(e) => setFormData({ ...formData, budget_range: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Requirements
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Any other specific requirements or preferences..."
                    value={formData.additional_requirements}
                    onChange={(e) => setFormData({ ...formData, additional_requirements: e.target.value })}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all"
                  />
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    type="submit"
                    className="flex-1 px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    Submit Request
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

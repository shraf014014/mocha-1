import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { TrendingUp, DollarSign, Users, Star, Loader2 } from "lucide-react";

interface InfluencerComparison {
  id: number;
  influencer_id: string;
  name: string;
  handle: string;
  platform: string;
  followers: number;
  avg_likes: number;
  avg_comments: number;
  avg_shares: number;
  rate_per_post: number;
  avg_rating: number;
  campaign_count: number;
  historical_er: number;
}

export default function InfluencerComparison() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [searchParams] = useSearchParams();
  const [influencers, setInfluencers] = useState<InfluencerComparison[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchComparison = async () => {
      const ids = searchParams.get("ids");
      if (!ids) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/influencers/compare?ids=${ids}`);
        const data = await response.json();
        setInfluencers(data);
      } catch (error) {
        console.error("Failed to fetch comparison:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchComparison();
    }
  }, [user, searchParams]);

  const calculateER = (influencer: InfluencerComparison) => {
    if (influencer.followers === 0) return 0;
    const totalEngagement = influencer.avg_likes + influencer.avg_comments + influencer.avg_shares;
    return ((totalEngagement / influencer.followers) * 100).toFixed(2);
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Influencer Comparison</h1>
          <p className="text-gray-600">Side-by-side comparison of influencer metrics</p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : influencers.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No influencers selected</h3>
            <p className="text-gray-600 mb-6">Select influencers from the influencers page to compare</p>
            <button
              onClick={() => navigate("/influencers")}
              className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Go to Influencers
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full bg-white/80 backdrop-blur-sm rounded-2xl border border-emerald-100 shadow-sm">
              <thead className="bg-emerald-50/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">Metric</th>
                  {influencers.map((influencer) => (
                    <th key={influencer.id} className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                      <div className="flex flex-col items-center">
                        <span className="font-bold">{influencer.name}</span>
                        <span className="text-xs text-gray-500 mt-1">{influencer.handle}</span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-6 py-4 font-medium text-gray-900">Platform</td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                        {influencer.platform}
                      </span>
                    </td>
                  ))}
                </tr>

                <tr className="bg-emerald-50/30">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-600" />
                      Followers
                    </div>
                  </td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center font-semibold text-gray-900">
                      {(influencer.followers / 1000).toFixed(1)}k
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-gray-600" />
                      Engagement Rate
                    </div>
                  </td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center">
                      <span className="text-lg font-bold text-emerald-600">{calculateER(influencer)}%</span>
                    </td>
                  ))}
                </tr>

                <tr className="bg-emerald-50/30">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-600" />
                      Rate per Post
                    </div>
                  </td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center font-semibold text-gray-900">
                      ${influencer.rate_per_post.toLocaleString()}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-6 py-4 font-medium text-gray-900">Average Likes</td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center text-gray-900">
                      {influencer.avg_likes.toLocaleString()}
                    </td>
                  ))}
                </tr>

                <tr className="bg-emerald-50/30">
                  <td className="px-6 py-4 font-medium text-gray-900">Average Comments</td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center text-gray-900">
                      {influencer.avg_comments.toLocaleString()}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-gray-600" />
                      Average Rating
                    </div>
                  </td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-semibold text-gray-900">
                          {influencer.avg_rating > 0 ? influencer.avg_rating.toFixed(1) : 'N/A'}
                        </span>
                      </div>
                    </td>
                  ))}
                </tr>

                <tr className="bg-emerald-50/30">
                  <td className="px-6 py-4 font-medium text-gray-900">Past Campaigns</td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center font-semibold text-gray-900">
                      {influencer.campaign_count}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="px-6 py-4 font-medium text-gray-900">Historical ER%</td>
                  {influencers.map((influencer) => (
                    <td key={influencer.id} className="px-6 py-4 text-center text-emerald-600 font-semibold">
                      {influencer.historical_er > 0 ? `${influencer.historical_er.toFixed(2)}%` : 'N/A'}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => navigate("/influencers")}
            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all"
          >
            Back to Influencers
          </button>
        </div>
      </div>
    </Layout>
  );
}

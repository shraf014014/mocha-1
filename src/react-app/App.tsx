import { BrowserRouter as Router, Routes, Route } from "react-router";
import { AuthProvider } from "@getmocha/users-service/react";
import HomePage from "@/react-app/pages/Home";
import AuthCallbackPage from "@/react-app/pages/AuthCallback";
import DashboardPage from "@/react-app/pages/Dashboard";
import BrandsPage from "@/react-app/pages/Brands";
import InfluencersPage from "@/react-app/pages/Influencers";
import CampaignsPage from "@/react-app/pages/Campaigns";
import CampaignDetailPage from "@/react-app/pages/CampaignDetail";
import PaymentsPage from "@/react-app/pages/Payments";
import MediaLibrary from "@/react-app/pages/MediaLibrary";
import CompliancePage from "@/react-app/pages/CompliancePage";
import Wishlists from "@/react-app/pages/Wishlists";
import InfluencerComparison from "@/react-app/pages/InfluencerComparison";

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth/callback" element={<AuthCallbackPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/influencers" element={<InfluencersPage />} />
          <Route path="/influencers/compare" element={<InfluencerComparison />} />
          <Route path="/campaigns" element={<CampaignsPage />} />
          <Route path="/campaigns/:id" element={<CampaignDetailPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/media" element={<MediaLibrary />} />
          <Route path="/compliance" element={<CompliancePage />} />
          <Route path="/wishlists" element={<Wishlists />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

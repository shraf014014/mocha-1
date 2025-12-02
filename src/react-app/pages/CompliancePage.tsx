import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "@getmocha/users-service/react";
import Layout from "@/react-app/components/Layout";
import { Shield, AlertTriangle, CheckCircle, Clock, Loader2 } from "lucide-react";

interface Certificate {
  id: number;
  entity_type: string;
  entity_id: number;
  certificate_name: string;
  certificate_url: string;
  issuing_body: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  status: string;
  entity_name?: string;
}

export default function CompliancePage() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const response = await fetch("/api/compliance/certificates");
        const data = await response.json();
        setCertificates(data);
      } catch (error) {
        console.error("Failed to fetch certificates:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchCertificates();
    }
  }, [user]);

  const getExpiryStatus = (expiryDate: string | null) => {
    if (!expiryDate) return { status: "unknown", color: "gray", icon: Clock };
    
    const expiry = new Date(expiryDate);
    const now = new Date();
    const daysUntilExpiry = Math.floor((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntilExpiry < 0) {
      return { status: "expired", color: "red", icon: AlertTriangle };
    } else if (daysUntilExpiry < 30) {
      return { status: "expiring soon", color: "yellow", icon: AlertTriangle };
    } else {
      return { status: "valid", color: "green", icon: CheckCircle };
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Compliance & Certificates</h1>
            <p className="text-gray-600">Track halal certificates and compliance documents</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Valid Certificates</p>
                <p className="text-2xl font-bold text-gray-900">
                  {certificates.filter((c) => getExpiryStatus(c.expiry_date).status === "valid").length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-yellow-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Expiring Soon</p>
                <p className="text-2xl font-bold text-gray-900">
                  {certificates.filter((c) => getExpiryStatus(c.expiry_date).status === "expiring soon").length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-red-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Expired</p>
                <p className="text-2xl font-bold text-gray-900">
                  {certificates.filter((c) => getExpiryStatus(c.expiry_date).status === "expired").length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
          </div>
        ) : certificates.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-12 border border-emerald-100 text-center">
            <Shield className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No certificates uploaded yet</h3>
            <p className="text-gray-600">Start tracking halal certificates for brands and products</p>
          </div>
        ) : (
          <div className="space-y-4">
            {certificates.map((cert) => {
              const expiryStatus = getExpiryStatus(cert.expiry_date);
              const StatusIcon = expiryStatus.icon;
              
              return (
                <div
                  key={cert.id}
                  className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-emerald-100 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Shield className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-lg font-bold text-gray-900">{cert.certificate_name}</h3>
                        <span className={`px-3 py-1 bg-${expiryStatus.color}-100 text-${expiryStatus.color}-700 rounded-full text-xs font-medium flex items-center gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {expiryStatus.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">Entity</p>
                          <p className="text-sm font-medium text-gray-900">
                            {cert.entity_name || `${cert.entity_type} #${cert.entity_id}`}
                          </p>
                        </div>
                        
                        {cert.issuing_body && (
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Issuing Body</p>
                            <p className="text-sm font-medium text-gray-900">{cert.issuing_body}</p>
                          </div>
                        )}
                        
                        {cert.expiry_date && (
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Expiry Date</p>
                            <p className="text-sm font-medium text-gray-900">
                              {new Date(cert.expiry_date).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <a
                      href={cert.certificate_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-4 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-200 transition-colors"
                    >
                      View Certificate
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

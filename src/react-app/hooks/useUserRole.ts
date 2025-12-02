import { useEffect, useState } from "react";
import { useAuth } from "@getmocha/users-service/react";

interface UserRole {
  role: string;
  related_entity_id: number | null;
}

export function useUserRole() {
  const { user } = useAuth();
  const [userRole, setUserRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserRole = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      
      try {
        const response = await fetch("/api/users/me");
        const data = await response.json();
        setUserRole(data.role);
      } catch (error) {
        console.error("Failed to fetch user role:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserRole();
  }, [user]);

  const isAdmin = userRole?.role === "admin";
  const isBrand = userRole?.role === "brand";
  const isInfluencer = userRole?.role === "influencer";
  const canSeeBudgets = isAdmin;

  return {
    userRole,
    loading,
    isAdmin,
    isBrand,
    isInfluencer,
    canSeeBudgets,
  };
}

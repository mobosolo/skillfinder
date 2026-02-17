import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { DashboardLayout } from "../components/DashboardLayout";
import { CheckCircle2 } from "lucide-react";

export function SubscriptionSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (!sessionId) {
      // If no session ID, redirect to subscription page or dashboard
      navigate("/subscription");
      return;
    }

    // Optionally, you can make an API call to your backend here
    // to confirm the session if needed, though the webhook should handle most of it.
    // Example: fetch(`/api/confirm-stripe-session?session_id=${sessionId}`);

    // Redirect to dashboard after a short delay
    const timer = setTimeout(() => {
      navigate("/dashboard");
    }, 5000); // Redirect after 5 seconds

    return () => clearTimeout(timer); // Clear timeout on unmount
  }, [sessionId, navigate]);

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center min-h-screen bg-emerald-50 text-emerald-800 p-4">
        <CheckCircle2 className="w-24 h-24 mb-6 text-emerald-500" />
        <h1 className="text-4xl font-bold mb-3 text-center">
          Abonnement Réussi !
        </h1>
        <p className="text-lg text-center mb-8 max-w-md">
          Votre abonnement a été activé avec succès. Vous allez être redirigé
          vers le tableau de bord.
        </p>
        <button
          onClick={() => navigate("/dashboard")}
          className="px-8 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
        >
          Aller au Tableau de Bord
        </button>
      </div>
    </DashboardLayout>
  );
}
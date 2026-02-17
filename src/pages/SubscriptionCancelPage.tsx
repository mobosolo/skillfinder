import { useNavigate } from "react-router-dom";
import { DashboardLayout } from "../components/DashboardLayout";
import { XCircle } from "lucide-react";

export function SubscriptionCancelPage() {
  const navigate = useNavigate();

  return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-50 text-red-800 p-4">
        <XCircle className="w-24 h-24 mb-6 text-red-500" />
        <h1 className="text-4xl font-bold mb-3 text-center">
          Paiement Annulé
        </h1>
        <p className="text-lg text-center mb-8 max-w-md">
          Votre paiement a été annulé. Vous pouvez réessayer ou contacter le
          support si le problème persiste.
        </p>
        <button
          onClick={() => navigate("/subscription")}
          className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
        >
          Retourner aux Abonnements
        </button>
      </div>
    </DashboardLayout>
  );
}
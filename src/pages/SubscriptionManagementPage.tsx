import { DashboardLayout } from "../components/DashboardLayout";
import {
  Check,
  Download,
  CreditCard,
  Calendar,
  TrendingUp,
} from "lucide-react";
import { useState, useEffect } from "react"; // Added useEffect
import { useAuth } from "../context/AuthContext"; // Import useAuth

// Interfaces for fetched data
interface Plan {
  id: number;
  name: string;
  description: string;
  price: number;
  cv_limit: number;
  duration_days: number;
}

interface UserSubscription {
  plan_id: number;
  plan_name: string;
  plan_description: string;
  plan_cv_limit: number;
  price: number;
  subscription_status: string;
  subscription_end_date: string;
  cv_quota_limit: number;
  cv_quota_used: number;
}

interface PaymentHistoryItem {
  id: number;
  amount: number;
  currency: string;
  status: string;
  period_start: string;
  period_end: string;
  payment_mode: string;
  invoice_number: string | null;
  created_at: string;
  plan_name: string;
}

export function SubscriptionManagementPage() {
  const { user, isAuthenticated } = useAuth();
  const apiBase = import.meta.env.VITE_API_URL || "http://localhost:3001";

  const [currentSubscription, setCurrentSubscription] =
    useState<UserSubscription | null>(null);
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [planChangeLoading, setPlanChangeLoading] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState<PaymentHistoryItem[]>([]);

  // Fetch plans and current subscription
  const fetchData = async () => {
    if (!isAuthenticated || !user?.token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      // Fetch available plans
      const plansResponse = await fetch(`${apiBase}/api/subscriptions/plans`);
      if (!plansResponse.ok) {
        throw new Error(
          "Erreur lors de la récupération des plans disponibles."
        );
      }
      const plansData: Plan[] = await plansResponse.json();
      setAvailablePlans(plansData);

      // Fetch current subscription
      const currentSubResponse = await fetch(
        `${apiBase}/api/subscriptions/current`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      if (!currentSubResponse.ok) {
        if (currentSubResponse.status === 404) {
          setCurrentSubscription(null);
        } else {
          throw new Error("Erreur lors de la recuperation de l'abonnement actuel.");
        }
      } else {
        const currentSubData: UserSubscription = await currentSubResponse.json();
        setCurrentSubscription(currentSubData);
      }

      const historyResponse = await fetch(`${apiBase}/api/subscriptions/history`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!historyResponse.ok) {
        throw new Error("Erreur lors de la recuperation de l'historique de paiements.");
      }
      const historyData: PaymentHistoryItem[] = await historyResponse.json();
      setPaymentHistory(historyData);
    } catch (err: any) {
      console.error("Failed to fetch subscription data:", err);
      setError(
        err.message || "Impossible de charger les informations d'abonnement."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAuthenticated, user?.token]);

  const handleSelectPlan = async (planId: number) => {
    if (
      !isAuthenticated ||
      !user?.token ||
      planChangeLoading
    )
      return;
    if (currentSubscription?.plan_id === planId) {
      setError("Vous êtes déjà abonné à ce plan.");
      return;
    }
    setError(null);
    setSuccessMessage(null);
    setPlanChangeLoading(true);
    try {
      const response = await fetch(
        `${apiBase}/api/subscriptions/subscribe-mock`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ plan_id: planId }),
        }
      );
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(
          errData.message || "Erreur lors du changement de plan."
        );
      }
      await fetchData();
      setSuccessMessage("Votre abonnement a été mis à jour avec succès.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Impossible de changer de plan."
      );
    } finally {
      setPlanChangeLoading(false);
    }
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = Math.abs(end.getTime() - now.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-gray-600">
          Chargement des abonnements...
        </div>
      </DashboardLayout>
    );
  }

  if (error && !currentSubscription) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-red-600">Erreur: {error}</div>
      </DashboardLayout>
    );
  }

  if (!currentSubscription) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-gray-600">
          Aucun abonnement trouvé. Veuillez vous abonner à un plan.
        </div>
      </DashboardLayout>
    );
  }

  const hasUnlimitedCv = currentSubscription.cv_quota_limit === -1;
  const cvUsagePercentage = hasUnlimitedCv
    ? 0
    : (currentSubscription.cv_quota_used / currentSubscription.cv_quota_limit) *
      100;
  const daysRemaining = getDaysRemaining(
    currentSubscription.subscription_end_date
  );
  const nextBillingDate = new Date(
    currentSubscription.subscription_end_date
  ).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Message de succès */}
        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {successMessage}
          </div>
        )}

        {/* Message d'erreur (sans masquer la page) */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Header */}
        <div>
          <h1 className="text-gray-900 mb-2">Gestion de l'abonnement</h1>
          <p className="text-gray-600">
            Gérez votre plan, facturation et utilisation mensuelle
          </p>
        </div>

        {/* Current Plan Card */}
        <div className="bg-gradient-to-br from-emerald-500 to-sky-500 rounded-xl p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <div className="text-white/80 mb-2">Plan actuel</div>
              <h2 className="text-white mb-4">
                Plan {currentSubscription.plan_name}
              </h2>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Check size={20} />
                  <span>
                    {currentSubscription.plan_cv_limit === -1
                      ? "CV illimités"
                      : `${currentSubscription.plan_cv_limit} CV / mois`}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Check size={20} />
                  <span>{currentSubscription.plan_description}</span>
                </div>
                {/* Add more dynamic features from plan_description or other fields if available */}
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 text-center">
              <div className="text-white/80 mb-2">Prix mensuel</div>
              <div className="text-white mb-1">
                {currentSubscription.price === 0
                  ? "Gratuit"
                  : `${currentSubscription.price} FCFA`}
              </div>
              <div className="text-white/80">
                Renouvelé le {nextBillingDate}
              </div>
            </div>
          </div>
        </div>

        {/* Usage Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="text-emerald-600" size={24} />
              </div>
            </div>
            <div className="text-gray-600 mb-2">CV analysés ce mois</div>
            <div className="text-gray-900 mb-3">
              {hasUnlimitedCv
                ? `${currentSubscription.cv_quota_used} / Illimité`
                : `${currentSubscription.cv_quota_used} / ${currentSubscription.cv_quota_limit}`}
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${cvUsagePercentage}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center">
                <Calendar className="text-sky-600" size={24} />
              </div>
            </div>
            <div className="text-gray-600 mb-2">Jours restants</div>
            <div className="text-gray-900">{daysRemaining} jours</div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <CreditCard className="text-purple-600" size={24} />
              </div>
            </div>
            <div className="text-gray-600 mb-2">Prochain paiement</div>
            <div className="text-gray-900">{nextBillingDate}</div>
          </div>
        </div>

        {/* Change Plan */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Changer de plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {availablePlans.map((plan) => {
              const isSelected = currentSubscription.plan_id === plan.id;
              const borderColor = isSelected
                ? "border-emerald-500 bg-emerald-50"
                : "border-gray-200 hover:border-gray-300";

              return (
                <div
                  key={plan.id}
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`border-2 rounded-xl p-6 cursor-pointer transition-all ${borderColor}`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-gray-900">{plan.name}</h3>
                    {isSelected && (
                      <span className="px-3 py-1 bg-emerald-500 text-white rounded-full text-sm">
                        Actuel
                      </span>
                    )}
                  </div>
                  <div className="text-gray-900 mb-4">
                    {plan.price === 0 ? "Gratuit" : `${plan.price} FCFA`}
                    {plan.price > 0 && (
                      <span className="text-gray-600">/mois</span>
                    )}
                  </div>
                  <ul className="space-y-2 mb-6">
                    <li className="flex items-start gap-2 text-gray-600">
                      <Check
                        className="text-emerald-600 flex-shrink-0 mt-0.5"
                        size={18}
                      />
                      <span>
                        {plan.cv_limit === -1
                          ? "CV illimités"
                          : `${plan.cv_limit} CV / mois`}
                      </span>
                    </li>
                    <li className="flex items-start gap-2 text-gray-600">
                      <Check
                        className="text-emerald-600 flex-shrink-0 mt-0.5"
                        size={18}
                      />
                      <span>{plan.description}</span>
                    </li>
                    {/* Add more dynamic features here if plans table had more detailed feature columns */}
                  </ul>
                  {!isSelected && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPlan(plan.id);
                      }}
                      disabled={planChangeLoading}
                      className="w-full py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {planChangeLoading
                        ? "Chargement..."
                        : (plan.id < currentSubscription.plan_id
                            ? "Rétrograder à "
                            : "Passer à ") + plan.name}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Billing History */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Historique de facturation</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="text-left text-gray-700 py-3 px-4">Date</th>
                  <th className="text-left text-gray-700 py-3 px-4">Periode</th>
                  <th className="text-left text-gray-700 py-3 px-4">Montant</th>
                  <th className="text-left text-gray-700 py-3 px-4">Statut</th>
                  <th className="text-left text-gray-700 py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {paymentHistory.map((invoice) => (
                  <tr key={invoice.id} className="border-b border-gray-100">
                    <td className="py-4 px-4 text-gray-600">
                      {new Date(invoice.created_at).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="py-4 px-4 text-gray-900">
                      {new Date(invoice.period_start).toLocaleDateString("fr-FR")} -{" "}
                      {new Date(invoice.period_end).toLocaleDateString("fr-FR")}
                    </td>
                    <td className="py-4 px-4 text-gray-900">
                      {(invoice.amount || 0).toLocaleString("fr-FR")} FCFA
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full">
                        {invoice.status === "paid" ? "Paye" : invoice.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <button
                        type="button"
                        disabled
                        title={
                          invoice.invoice_number
                            ? `Facture ${invoice.invoice_number} bientot disponible`
                            : "Facture bientot disponible"
                        }
                        className="text-sky-600/70 cursor-not-allowed flex items-center gap-2"
                      >
                        <Download size={18} />
                        Telecharger
                      </button>
                    </td>
                  </tr>
                ))}
                {paymentHistory.length === 0 && (
                  <tr>
                    <td className="py-6 px-4 text-gray-500" colSpan={5}>
                      Aucun paiement trouve pour le moment.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Payment Method (still static) */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Moyen de paiement</h2>
          <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
            <div className="w-12 h-12 bg-sky-100 rounded-lg flex items-center justify-center">
              <CreditCard className="text-sky-600" size={24} />
            </div>
            <div className="flex-1">
              <div className="text-gray-900">Carte bancaire</div>
              <div className="text-gray-600">•••• •••• •••• 4242</div>
            </div>
            <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
              Modifier
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}





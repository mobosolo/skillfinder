import { Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "../components/Logo";
import { DashboardLayout } from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useStripe } from "@stripe/react-stripe-js"; // Import useStripe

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

export function SubscriptionPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const stripe = useStripe(); // Initialize Stripe

  const [currentSubscription, setCurrentSubscription] =
    useState<UserSubscription | null>(null);
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [planChangeLoading, setPlanChangeLoading] = useState(false);

  const fetchData = async () => {
    if (!isAuthenticated || !user?.token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const plansResponse = await fetch(
        "http://localhost:3001/api/subscriptions/plans"
      );
      if (!plansResponse.ok)
        throw new Error(
          "Erreur lors de la récupération des plans disponibles."
        );
      const plansData: Plan[] = await plansResponse.json();
      setAvailablePlans(plansData);

      const currentSubResponse = await fetch(
        "http://localhost:3001/api/subscriptions/current",
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      if (!currentSubResponse.ok) {
        // If no current subscription, it might return 404, which is not an error here
        if (currentSubResponse.status === 404) {
          setCurrentSubscription(null);
        } else {
          throw new Error(
            "Erreur lors de la récupération de l'abonnement actuel."
          );
        }
      } else {
        const currentSubData: UserSubscription = await currentSubResponse.json();
        setCurrentSubscription(currentSubData);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les informations d'abonnement."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [isAuthenticated, user?.token]);

  const handleSelectPlan = async (planId: number) => {
    if (!stripe || !isAuthenticated || !user?.token || planChangeLoading) return;

    if (currentSubscription?.plan_id === planId) {
      setError("Vous êtes déjà abonné à ce plan.");
      return;
    }
    setError(null);
    setSuccessMessage(null);
    setPlanChangeLoading(true);

    try {
      const response = await fetch(
        "http://localhost:3001/api/subscriptions/create-checkout-session",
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
          errData.message || "Erreur lors de la création de la session de paiement."
        );
      }
      const { url } = await response.json();
      window.location.href = url; // Redirect to Stripe Checkout
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Impossible de lancer le processus de paiement."
      );
    } finally {
      setPlanChangeLoading(false);
    }
  };

  const handleConfirm = () => {
    navigate("/dashboard"); // Navigate to dashboard after selecting/confirming plan
  };

  if (!isAuthenticated) {
    navigate("/login"); // Redirect to login if not authenticated
    return null;
  }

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

  return (
    <DashboardLayout>
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-sky-50 p-4 py-12">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-gray-900 mb-4">Choisissez votre abonnement</h1>
            <p className="text-gray-600">
              Sélectionnez le plan qui correspond à vos besoins de recrutement
            </p>
          </div>

          {/* Message de succès */}
          {successMessage && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
              {successMessage}
            </div>
          )}

          {/* Message d'erreur (sans masquer la page) */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Current Plan Display */}
          {currentSubscription && (
            <div className="bg-white rounded-xl border border-emerald-300 p-6 mb-8 shadow-md">
              <h2 className="text-gray-900 mb-2">
                Votre plan actuel :{" "}
                <span className="text-emerald-600">
                  {currentSubscription.plan_name}
                </span>
              </h2>
              <p className="text-gray-700">
                Quota CV utilisé : {currentSubscription.cv_quota_used} /{" "}
                {currentSubscription.cv_quota_limit}
              </p>
              <p className="text-gray-700">
                Statut : {currentSubscription.subscription_status}
              </p>
              {currentSubscription.subscription_end_date && (
                <p className="text-gray-700">
                  Date de fin :{" "}
                  {new Date(
                    currentSubscription.subscription_end_date
                  ).toLocaleDateString()}
                </p>
              )}
            </div>
          )}

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {availablePlans.map((plan) => {
              const isSelected = currentSubscription?.plan_id === plan.id;
              const borderColor = isSelected
                ? "border-emerald-500 shadow-xl"
                : "border-gray-200";

              return (
                <div
                  key={plan.id}
                  onClick={() =>
                    !planChangeLoading && handleSelectPlan(plan.id)
                  }
                  className={`relative bg-white border-2 ${borderColor} rounded-2xl p-8 transition-all hover:shadow-lg ${
                    plan.name === "Pro" ? "scale-105" : ""
                  } ${isSelected ? "ring-4 ring-emerald-200" : ""} ${
                    planChangeLoading
                      ? "opacity-70 cursor-wait"
                      : "cursor-pointer"
                  }`}
                >
                  {/* Popular Badge */}
                  {plan.name === "Pro" && ( // Keep 'Pro' as popular
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-white rounded-full">
                      Recommandé
                    </div>
                  )}

                  {/* Selected Badge */}
                  {isSelected && (
                    <div className="absolute -top-3 -right-3 w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <Check className="text-white" size={20} />
                    </div>
                  )}

                  {/* Plan Name */}
                  <h3 className="text-gray-900 mb-4">{plan.name}</h3>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-gray-900">
                      {plan.price === 0 ? "Standard" : `${plan.price} XOF`}
                    </span>
                    {plan.price > 0 && (
                      <span className="text-gray-500">/mois</span>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <Check
                        className="text-emerald-500 flex-shrink-0 mt-0.5"
                        size={20}
                      />
                      <span className="text-gray-600">
                        {plan.cv_limit === -1
                          ? "CV illimités"
                          : `${plan.cv_limit} CV / mois`}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check
                        className="text-emerald-500 flex-shrink-0 mt-0.5"
                        size={20}
                      />
                      <span className="text-gray-600">{plan.description}</span>
                    </li>
                    {/* Add more dynamic features here if plans table had more detailed feature columns */}
                  </ul>
                </div>
              );
            })}
          </div>

          {/* Confirm Button */}
          <div className="text-center">
            <button
              onClick={handleConfirm}
              className="px-12 py-4 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
            >
              Accéder au tableau de bord
            </button>
            <p className="text-gray-600 mt-4">
              Vous pouvez changer de plan à tout moment depuis vos paramètres
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

import { DashboardLayout } from "../components/DashboardLayout";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Download,
  Star,
  X,
  CheckCircle,
  FileText,
  Briefcase,
  GraduationCap,
} from "lucide-react";
import { useState, useEffect } from "react"; // Added useEffect
import { useAuth } from "../context/AuthContext"; // Import useAuth


// Candidate interface to match backend structure
interface Candidate {
  id: string;
  job_id: string;
  name: string;
  score: number | null;
  status: "new" | "shortlisted" | "rejected";
  summary: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  position?: string;
  experience?: {
    title: string;
    company: string;
    period: string;
    description: string;
    matching: number;
  }[];
  education?: {
    degree: string;
    school: string;
    year: string;
    specialization?: string;
  }[];
  skills?: {
    [category: string]: string[];
  };
  languages?: {
    name: string;
    level: string;
  }[];
}

export function CandidateDetailPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCandidateDetails = async () => {
    if (!id || !isAuthenticated || !user?.token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `http://localhost:3001/api/candidates/${id}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la récupération des détails du candidat."
        );
      }
      const data: Candidate = await response.json();
      setCandidate(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les détails du candidat."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidateDetails();
  }, [id, isAuthenticated, user?.token]);

  const getScoreColor = (score: number) => {
    if (score >= 85) return "from-emerald-500 to-green-500";
    if (score >= 70) return "from-sky-500 to-emerald-500";
    return "from-yellow-500 to-orange-500";
  };

  const updateStatus = async (
    newStatus: "new" | "shortlisted" | "rejected"
  ) => {
    if (!candidate || !user?.token) return;
    setError(null);
    setActionLoading(true);
    try {
      const response = await fetch(
        `http://localhost:3001/api/candidates/${String(candidate.id)}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la mise à jour du statut."
        );
      }
      setCandidate((prev) => (prev ? { ...prev, status: newStatus } : null));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de mettre à jour le statut."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const toggleShortlist = () => {
    if (!candidate) return;
    const newStatus =
      candidate.status === "shortlisted" ? "new" : "shortlisted";
    updateStatus(newStatus);
  };

  const handleReject = () => {
    if (!candidate) return;
    if (window.confirm("Êtes-vous sûr de vouloir rejeter ce candidat ?")) {
      updateStatus("rejected");
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-gray-600">
          Chargement des détails du candidat...
        </div>
      </DashboardLayout>
    );
  }

  if (error && !candidate) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-red-600">Erreur: {error}</div>
      </DashboardLayout>
    );
  }

  if (!candidate) {
    return (
      <DashboardLayout>
        <div className="text-center p-8">
          <h1 className="text-xl text-gray-800">Candidat non trouvé</h1>
          <p className="text-gray-600 mt-2">
            Le candidat avec l'ID "{id}" n'existe pas ou vous n'êtes pas
            autorisé à y accéder.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  const displayScore = candidate.score ?? 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center justify-between gap-4">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800 font-medium shrink-0"
            >
              Fermer
            </button>
          </div>
        )}

        {/* Back Button */}
        <Link
          to={`/results?jobId=${candidate.job_id}`}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-emerald-600 transition-colors"
        >
          <ArrowLeft size={20} />
          Retour aux résultats
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Profile Picture & Score */}
            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 bg-gradient-to-br from-emerald-400 to-sky-400 rounded-full flex items-center justify-center text-white text-4xl">
                {candidate.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>

              {/* Score Circle */}
              <div className="relative w-24 h-24">
                <svg className="transform -rotate-90 w-24 h-24">
                  <defs>
                    <linearGradient
                      id="candidate-gradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="100%" stopColor="#0EA5E9" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="url(#candidate-gradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 40}`}
                    strokeDashoffset={`${
                      2 * Math.PI * 40 * (1 - displayScore / 100)
                    }`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-emerald-600">
                    {candidate.score ?? "—"}
                  </span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4">
              <div>
                <h1 className="text-gray-900 mb-2">{candidate.name}</h1>
                <p className="text-gray-600">
                  {/* candidate.position is not in backend */}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-gray-600">Email</div>
                  <div className="text-gray-900">
                    {candidate.email || "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Téléphone</div>
                  <div className="text-gray-900">
                    {candidate.phone || "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Localisation</div>
                  <div className="text-gray-900">
                    {candidate.location || "N/A"}
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">Score Matching</div>
                  <div className="text-emerald-600">
                    {candidate.score != null ? `${candidate.score}%` : "—"}
                  </div>
                </div>
              </div>

              {/* Matching Bar */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">
                    Adéquation avec le poste
                  </span>
                  <span className="text-emerald-600">
                    {candidate.score != null ? `${candidate.score}%` : "—"}
                  </span>
                </div>
                <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${getScoreColor(
                      displayScore
                    )}`}
                    style={{ width: `${displayScore}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex lg:flex-col gap-3">
              <button
                onClick={toggleShortlist}
                disabled={actionLoading}
                className={`px-6 py-3 rounded-lg transition-colors flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed ${
                  candidate.status === "shortlisted"
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                }`}
              >
                <Star
                  size={20}
                  fill={
                    candidate.status === "shortlisted" ? "currentColor" : "none"
                  }
                />
                {candidate.status === "shortlisted"
                  ? "Shortlisté"
                  : "Shortlist"}
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoading || candidate.status === "rejected"}
                className="px-6 py-3 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X size={20} />
                {candidate.status === "rejected" ? "Rejeté" : "Rejeter"}
              </button>
              <button className="px-6 py-3 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition-colors flex items-center gap-2 justify-center">
                <Download size={20} />
                Exporter
              </button>
            </div>
          </div>
        </div>

        {/* Removed detailed sections for now as they are not supported by the backend */}
        {/* Experience */}
        {/* <div className="bg-white rounded-xl border border-gray-200 p-8">...</div> */}
        {/* Education */}
        {/* <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">...</div> */}
        {/* Skills */}
        {/* <div className="bg-white rounded-xl border border-gray-200 p-8">...</div> */}
        {/* CV Preview */}
        {/* <div className="bg-white rounded-xl border border-gray-200 p-8">...</div> */}

        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Résumé de l'analyse IA</h2>
          <p className="text-gray-700 whitespace-pre-line">{candidate.summary}</p>
        </div>
      </div>
    </DashboardLayout>
  );
    
}

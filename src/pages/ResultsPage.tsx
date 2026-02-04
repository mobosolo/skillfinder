import { DashboardLayout } from "../components/DashboardLayout";
import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, Download, Star, Eye } from "lucide-react";
import { useAuth } from "../context/AuthContext"; // Import useAuth

// Shared interfaces
interface Job {
  id: string; // Changed to string to match backend
  user_id: number;
  title: string;
  description: string;
  required_skills: string; // From backend (comma-separated string)
  experience: string;
  cv_received: number; // From backend
  shortlisted: number; // From backend
  status: "open" | "closed";
  date_created: string; // From backend
}

interface Candidate {
  id: string;
  job_id: string;
  name: string;
  score: number | null;
  status: "new" | "shortlisted" | "rejected";
  summary: string;
}

export function ResultsPage() {
  const { user, isAuthenticated } = useAuth(); // Destructure user and isAuthenticated from useAuth()
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get("jobId");

  const [currentJob, setCurrentJob] = useState<Job | null>(null);
  const [allCandidates, setAllCandidates] = useState<Candidate[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const fetchJobAndCandidates = async () => {
    if (!jobId || !isAuthenticated || !user?.token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      // Fetch job details
      const jobResponse = await fetch(
        `http://localhost:3001/api/jobs/${jobId}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      if (!jobResponse.ok) {
        const data = await jobResponse.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la récupération du poste."
        );
      }
      const jobData: Job = await jobResponse.json();
      setCurrentJob(jobData);

      const candidatesResponse = await fetch(
        `http://localhost:3001/api/candidates?jobId=${jobId}`,
        {
          headers: { Authorization: `Bearer ${user.token}` },
        }
      );
      if (!candidatesResponse.ok) {
        const data = await candidatesResponse.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la récupération des candidats."
        );
      }
      const candidatesData: Candidate[] = await candidatesResponse.json();
      setAllCandidates(candidatesData);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger les données."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobAndCandidates();
  }, [jobId, isAuthenticated, user?.token]);

  const filteredCandidates = useMemo(() => {
    const score = (s: number | null) => s ?? 0;
    return allCandidates
      .filter((c) => score(c.score) >= minScore)
      .filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => score(b.score) - score(a.score));
  }, [allCandidates, minScore, searchQuery]);

  const shortlistedCandidatesCount = useMemo(
    () => allCandidates.filter((c) => c.status === "shortlisted").length,
    [allCandidates]
  );

  const getScoreTextColor = (score: number) => {
    if (score >= 85) return "text-emerald-600";
    if (score >= 70) return "text-sky-600";
    return "text-orange-600";
  };

  const toggleShortlist = async (
    candidateId: string,
    currentStatus: string
  ) => {
    if (!user?.token) return;
    setError(null);
    setActionLoadingId(candidateId);
    const newStatus = currentStatus === "shortlisted" ? "new" : "shortlisted";

    try {
      const response = await fetch(
        `http://localhost:3001/api/candidates/${candidateId}`,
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
      setAllCandidates((prev) =>
        prev.map((c) =>
          String(c.id) === String(candidateId) ? { ...c, status: newStatus } : c
        )
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de mettre à jour le statut."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  if (!jobId) {
    return (
      <DashboardLayout>
        <div className="text-center p-8">
          <h1 className="text-xl text-gray-800">Aucun poste sélectionné</h1>
          <p className="text-gray-600 mt-2">
            Veuillez sélectionner un poste depuis la page{" "}
            <Link to="/jobs" className="text-emerald-600 hover:underline">
              Gestion des postes
            </Link>{" "}
            ou{" "}
            <Link to="/upload" className="text-emerald-600 hover:underline">
              Téléverser des CV
            </Link>
            .
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-gray-600">
          Chargement des résultats...
        </div>
      </DashboardLayout>
    );
  }

  if (error && !currentJob) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-red-600">Erreur: {error}</div>
      </DashboardLayout>
    );
  }

  if (!currentJob) {
    return (
      <DashboardLayout>
        <div className="text-center p-8">
          <h1 className="text-xl text-gray-800">Poste non trouvé</h1>
          <p className="text-gray-600 mt-2">
            Le poste avec l'ID "{jobId}" n'existe pas ou vous n'êtes pas
            autorisé à y accéder.
          </p>
        </div>
      </DashboardLayout>
    );
  }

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

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-gray-900 mb-2">Résultats d'analyse</h1>
            <p className="text-gray-600">
              {allCandidates.length} candidats analysés pour le poste "
              {currentJob.title}"
            </p>
          </div>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2">
              <Download size={20} />
              <span className="hidden md:inline">Exporter</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un candidat..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Min Score Filter */}
            <div>
              <select
                value={minScore}
                onChange={(e) => setMinScore(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value={0}>Score minimum</option>
                <option value={90}>90+</option>
                <option value={80}>80+</option>
                <option value={70}>70+</option>
                <option value={60}>60+</option>
              </select>
            </div>
          </div>
        </div>

        {/* Shortlist Summary */}
        {shortlistedCandidatesCount > 0 && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Star className="text-emerald-600" size={20} />
              <span className="text-emerald-900">
                {shortlistedCandidatesCount} candidat(s) shortlisté(s)
              </span>
            </div>
            <button className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
              Exporter la shortlist
            </button>
          </div>
        )}

        {/* Candidates List */}
        <div className="space-y-4">
          {filteredCandidates.map((candidate) => (
            <div
              key={candidate.id}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-all"
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                {/* Score Circle */}
                <div className="flex-shrink-0">
                  <div className="relative w-24 h-24">
                    <svg className="transform -rotate-90 w-24 h-24">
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
                        stroke="url(#gradient)"
                        strokeWidth="8"
                        fill="none"
                        strokeDasharray={`${2 * Math.PI * 40}`}
                        strokeDashoffset={`${
                          2 * Math.PI * 40 * (1 - (candidate.score ?? 0) / 100)
                        }`}
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient
                          id="gradient"
                          x1="0%"
                          y1="0%"
                          x2="0%"
                          y2="100%"
                        >
                          <stop offset="0%" stopColor="#10B981" />
                          <stop offset="100%" stopColor="#0EA5E9" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold">
                      <span className={getScoreTextColor(candidate.score ?? 0)}>
                        {candidate.score ?? "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Candidate Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="text-gray-900 mb-1">{candidate.name}</h3>
                  </div>
                  <p className="text-gray-600 text-sm">{candidate.summary}</p>
                </div>

                {/* Actions */}
                <div className="flex lg:flex-col gap-3">
                  <Link
                    to={`/candidate/${String(candidate.id)}`}
                    className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Eye size={18} />
                    <span className="hidden md:inline">Détails</span>
                  </Link>
                  <button
                    onClick={() =>
                      toggleShortlist(String(candidate.id), candidate.status)
                    }
                    disabled={actionLoadingId === String(candidate.id)}
                    className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      candidate.status === "shortlisted"
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                    }`}
                  >
                    <Star
                      size={18}
                      fill={
                        candidate.status === "shortlisted"
                          ? "currentColor"
                          : "none"
                      }
                    />
                    <span className="hidden md:inline">
                      {candidate.status === "shortlisted"
                        ? "Shortlisté"
                        : "Shortlist"}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

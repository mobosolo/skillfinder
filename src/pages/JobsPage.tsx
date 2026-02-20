import { DashboardLayout } from "../components/DashboardLayout";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext"; // Import useAuth
import { ConfirmModal } from "../components/ConfirmModal";

interface Job {
  id: string;
  user_id: number; // From backend
  title: string;
  description: string;
  required_skills: string; // From backend (comma-separated string)
  experience: string;
  cv_received: number; // From backend
  shortlisted: number; // From backend
  status: "open" | "closed";
  date_created: string; // From backend
}

export function JobsPage() {
  const { user, isAuthenticated } = useAuth(); // Get user and isAuthenticated from AuthContext
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    skills: "", // Comma-separated string for form
    experience: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

  const fetchJobs = async () => {
    if (!isAuthenticated || !user?.token) {
      setLoading(false);
      setJobs([]); // Clear jobs if not authenticated
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("http://localhost:3001/api/jobs", {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      if (!response.ok) {
        throw new Error("Erreur lors de la récupération des postes.");
      }
      const data: Job[] = await response.json();
      setJobs(data);
    } catch (err: any) {
      console.error("Failed to fetch jobs:", err);
      setError(err.message || "Impossible de charger les postes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [isAuthenticated, user?.token]); // Refetch when auth state or token changes

  useEffect(() => {
    if (editingJob) {
      setFormData({
        title: editingJob.title,
        description: editingJob.description,
        skills: editingJob.required_skills, // Use required_skills directly
        experience: editingJob.experience,
      });
    } else {
      setFormData({ title: "", description: "", skills: "", experience: "" });
    }
  }, [editingJob]);

  const handleOpenAddModal = () => {
    setEditingJob(null);
    setShowModal(true);
  };

  const handleOpenEditModal = (job: Job) => {
    setEditingJob(job);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingJob(null);
    setFormData({ title: "", description: "", skills: "", experience: "" }); // Reset form
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!user?.token) return;

    setError(null);
    setActionLoading(true);

    const jobData = {
      title: formData.title,
      description: formData.description,
      required_skills: formData.skills,
      experience: formData.experience,
    };

    try {
      let response;
      if (editingJob) {
        response = await fetch(
          `http://localhost:3001/api/jobs/${editingJob.id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${user.token}`,
            },
            body: JSON.stringify({ ...jobData, status: editingJob.status }),
          }
        );
      } else {
        response = await fetch("http://localhost:3001/api/jobs", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(jobData),
        });
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la sauvegarde du poste."
        );
      }
      await fetchJobs();
      handleCloseModal();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de sauvegarder le poste."
      );
    } finally {
      setActionLoading(false);
      setJobToDelete(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user?.token) return;
    setError(null);
    setActionLoading(true);
    try {
      const response = await fetch(`http://localhost:3001/api/jobs/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          (data as { message?: string }).message ||
            "Erreur lors de la suppression du poste."
        );
      }
      await fetchJobs();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Impossible de supprimer le poste."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.required_skills.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const openJobsCount = jobs.filter((j) => j.status === "open").length;
  const totalCvReceived = jobs.reduce((sum, j) => sum + j.cv_received, 0);
  const totalShortlisted = jobs.reduce((sum, j) => sum + j.shortlisted, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-gray-900 mb-2">Gestion des postes</h1>
            <p className="text-gray-600">
              Gérez vos offres d'emploi et suivez les candidatures
            </p>
          </div>
          <button
            onClick={handleOpenAddModal}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 justify-center"
          >
            <Plus size={20} />
            Ajouter un poste
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Postes ouverts</div>
            <div className="text-gray-900">{openJobsCount}</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Total CV reçus</div>
            <div className="text-gray-900">{totalCvReceived}</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Total shortlistés</div>
            <div className="text-gray-900">{totalShortlisted}</div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white p-6 rounded-xl border border-gray-200">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un poste..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>

        {/* Bannière d'erreur (sans masquer la liste) */}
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

        {loading ? (
          <div className="text-center p-8 text-gray-600">
            Chargement des postes...
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="text-center text-gray-600 p-8 bg-white rounded-xl border border-gray-200">
            Aucun poste trouvé. Ajoutez-en un nouveau !
          </div>
        ) : (
          <div className="space-y-4">
            {filteredJobs.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-xl border border-gray-200 p-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-start gap-6">
                  <div className="flex-1 space-y-4">
                    {/* Title & Status */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-gray-900 mb-2">{job.title}</h3>
                        <p className="text-gray-600">{job.description}</p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full flex items-center gap-2 ${
                          job.status === "open"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {job.status === "open" ? (
                          <>
                            <CheckCircle size={16} /> Ouvert
                          </>
                        ) : (
                          <>
                            <XCircle size={16} /> Fermé
                          </>
                        )}
                      </span>
                    </div>

                    {/* Skills */}
                    <div>
                      <div className="text-gray-600 mb-2">
                        Compétences requises:
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {job.required_skills.split(",").map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-sky-100 text-sky-700 rounded-full"
                          >
                            {skill.trim()}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Experience */}
                    <div className="flex items-center gap-6 text-gray-600">
                      <span>Expérience: {job.experience}</span>
                      <span>
                        Créé le{" "}
                        {new Date(job.date_created)
                          .toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                          .replace(".", "")}
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 text-gray-700">
                        <Users size={18} className="text-sky-600" />
                        <span>{job.cv_received} CV reçus</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-700">
                        <CheckCircle size={18} className="text-emerald-600" />
                        <span>{job.shortlisted} shortlistés</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex lg:flex-col gap-3">
                    <Link
                      to={`/results?jobId=${job.id}`}
                      className="px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors flex items-center gap-2 justify-center"
                    >
                      <Users size={18} />
                      <span className="hidden md:inline">Voir les candidats</span>
                    </Link>
                    <button
                      onClick={() => handleOpenEditModal(job)}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-sky-100 text-sky-700 rounded-lg hover:bg-sky-200 transition-colors flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Edit size={18} />
                      <span className="hidden md:inline">Modifier</span>
                    </button>
                    <button
                      onClick={() => setJobToDelete(job)}
                      disabled={actionLoading}
                      className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors flex items-center gap-2 justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 size={18} />
                      <span className="hidden md:inline">Supprimer</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add/Edit Job Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8">
              <h2 className="text-gray-900 mb-6">
                {editingJob ? "Modifier le poste" : "Ajouter un nouveau poste"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Title */}
                <div>
                  <label className="block text-gray-700 mb-2">
                    Titre du poste
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Ex: Développeur Full Stack"
                    required
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-gray-700 mb-2">
                    Description détaillée
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Décrivez le poste et les responsabilités..."
                    required
                  />
                </div>

                {/* Skills */}
                <div>
                  <label className="block text-gray-700 mb-2">
                    Compétences requises (séparées par des virgules)
                  </label>
                  <input
                    type="text"
                    value={formData.skills}
                    onChange={(e) =>
                      setFormData({ ...formData, skills: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="React, Node.js, TypeScript, MongoDB"
                    required
                  />
                </div>

                {/* Experience */}
                <div>
                  <label className="block text-gray-700 mb-2">
                    Niveau d'expérience requis
                  </label>
                  <select
                    value={formData.experience}
                    onChange={(e) =>
                      setFormData({ ...formData, experience: e.target.value })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    <option value="">Sélectionnez</option>
                    <option value="0-2 ans">Junior (0-2 ans)</option>
                    <option value="3-5 ans">Intermédiaire (3-5 ans)</option>
                    <option value="5+ ans">Senior (5+ ans)</option>
                  </select>
                </div>

                {/* Buttons */}
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
                    {error}
                  </div>
                )}
                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={actionLoading}
                    className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading
                      ? "Enregistrement..."
                      : editingJob
                      ? "Enregistrer les modifications"
                      : "Créer le poste"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    disabled={actionLoading}
                    className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
                  >
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        <ConfirmModal
          open={!!jobToDelete}
          title="Supprimer ce poste"
          message={
            jobToDelete
              ? `Confirmer la suppression du poste "${jobToDelete.title}" ?`
              : ""
          }
          confirmText="Supprimer"
          loading={actionLoading}
          onConfirm={() => {
            if (jobToDelete) {
              handleDelete(String(jobToDelete.id));
            }
          }}
          onCancel={() => setJobToDelete(null)}
        />
      </div>
    </DashboardLayout>
  );
}




import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash2, 
  Mail
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ConfirmModal } from '../components/ConfirmModal';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface AdminUserRow {
  id: number;
  company_name: string;
  email: string;
  plan: string;
  status: string;
  cv_analyzed: number;
  revenue: number;
  last_activity: string | null;
}

export function AdminUsersPage() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPlan, setFilterPlan] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [viewUser, setViewUser] = useState<AdminUserRow | null>(null);
  const [userToDelete, setUserToDelete] = useState<AdminUserRow | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
  const [editStatus, setEditStatus] = useState("active");
  const [editPlan, setEditPlan] = useState("Standard");

  const fetchUsers = async () => {
    if (!user?.token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiBase}/api/admin/users`, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || 'Erreur lors du chargement des utilisateurs.');
      }
      const data: AdminUserRow[] = await response.json();
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user?.token]);

  const openEditModal = (row: AdminUserRow) => {
    setSelectedUser(row);
    setEditStatus(row.status || "active");
    setEditPlan(row.plan || "Standard");
  };

  const closeEditModal = () => {
    setSelectedUser(null);
  };

  const handleView = (row: AdminUserRow) => {
    setViewUser(row);
  };

  const handleUpdate = async () => {
    if (!selectedUser || !user?.token) return;
    setActionLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiBase}/api/admin/users/${selectedUser.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          status: editStatus,
          plan_name: editPlan,
        }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Erreur lors de la mise a jour.");
      }
      closeEditModal();
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!user?.token || !userToDelete) return;
    setActionLoading(true);
    setError(null);
    try {
      const response = await fetch(`${apiBase}/api/admin/users/${userToDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Erreur lors de la suppression.");
      }
      await fetchUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue.");
    } finally {
      setActionLoading(false);
      setUserToDelete(null);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPlan = filterPlan === 'all' || u.plan === filterPlan;
    const matchesStatus = filterStatus === 'all' || u.status === filterStatus;
    return matchesSearch && matchesPlan && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-[#10B981]/10 text-[#10B981]';
      case 'cancelled':
      case 'inactive':
        return 'bg-gray-100 text-gray-600';
      case 'past_due':
      case 'suspended':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Actif';
      case 'cancelled':
      case 'inactive':
        return 'Inactif';
      case 'past_due':
      case 'suspended':
        return 'Suspendu';
      default:
        return status;
    }
  };

  const getPlanColor = (plan: string) => {
    switch (plan) {
      case 'Enterprise':
        return 'bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white';
      case 'Pro':
        return 'bg-[#0EA5E9]/10 text-[#0EA5E9]';
      case 'Standard':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Gestion des{' '}
              <span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">
                Utilisateurs
              </span>
            </h1>
            <p className="text-gray-600">Gerez tous les utilisateurs de la plateforme SkillFinder</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 bg-white rounded-xl border border-gray-200 text-sm">
              <span className="text-gray-600">Total: </span>
              <span className="font-bold text-gray-900">{users.length} utilisateurs</span>
            </div>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <p className="text-sm text-gray-600 mb-1">Actifs</p>
            <p className="text-2xl font-bold text-[#10B981]">
              {users.filter(u => u.status === 'active').length}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <p className="text-sm text-gray-600 mb-1">Inactifs</p>
            <p className="text-2xl font-bold text-gray-600">
              {users.filter(u => u.status === 'inactive' || u.status === 'cancelled').length}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <p className="text-sm text-gray-600 mb-1">Suspendus</p>
            <p className="text-2xl font-bold text-red-500">
              {users.filter(u => u.status === 'past_due' || u.status === 'suspended').length}
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] rounded-xl p-4 shadow-sm text-white"
          >
            <p className="text-sm text-white/80 mb-1">CV Analyses Total</p>
            <p className="text-2xl font-bold">
              {users.reduce((acc, u) => acc + u.cv_analyzed, 0).toLocaleString()}
            </p>
          </motion.div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher une entreprise ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterPlan}
                onChange={(e) => setFilterPlan(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent appearance-none"
              >
                <option value="all">Tous les plans</option>
                <option value="Standard">Standard</option>
                <option value="Pro">Pro</option>
                <option value="Enterprise">Enterprise</option>
              </select>
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent appearance-none"
              >
                <option value="all">Tous les statuts</option>
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="past_due">Suspendu</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Entreprise</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Plan</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Statut</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">CV Analyses</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Revenus</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Derniere activite</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((row, index) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div>
                        <div className="font-semibold text-gray-900">{row.company_name}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1">
                          <Mail size={14} />
                          {row.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getPlanColor(row.plan)}`}>
                        {row.plan}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-lg text-sm font-semibold ${getStatusColor(row.status)}`}>
                        {getStatusLabel(row.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-gray-900">{row.cv_analyzed.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-[#10B981]">{row.revenue.toLocaleString()} FCFA</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-600">
                        {row.last_activity ? new Date(row.last_activity).toLocaleString('fr-FR') : '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleView(row)}
                          className="p-2 hover:bg-[#10B981]/10 rounded-lg transition-colors group"
                        >
                          <Eye size={18} className="text-gray-600 group-hover:text-[#10B981]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(row)}
                          className="p-2 hover:bg-[#0EA5E9]/10 rounded-lg transition-colors group"
                        >
                          <Edit size={18} className="text-gray-600 group-hover:text-[#0EA5E9]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setUserToDelete(row)}
                          className="p-2 hover:bg-red-50 rounded-lg transition-colors group"
                        >
                          <Trash2 size={18} className="text-gray-600 group-hover:text-red-600" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {loading && (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          )}

          {!loading && filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">Aucun utilisateur trouve</p>
            </div>
          )}
        </div>

        {selectedUser && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Modifier utilisateur</h3>
              <p className="text-sm text-gray-600">{selectedUser.email}</p>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="active">Actif</option>
                  <option value="inactive">Inactif</option>
                  <option value="cancelled">Annule</option>
                  <option value="past_due">Suspendu</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Plan</label>
                <select
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="Standard">Standard</option>
                  <option value="Pro">Pro</option>
                  <option value="Enterprise">Enterprise</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={handleUpdate}
                  className="flex-1 py-2 bg-emerald-600 text-white rounded-lg disabled:opacity-50"
                >
                  {actionLoading ? "Enregistrement..." : "Enregistrer"}
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={closeEditModal}
                  className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg"
                >
                  Annuler
                </button>
              </div>
            </div>
          </div>
        )}

        {viewUser && (
          <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Details utilisateur</h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-semibold">Entreprise:</span> {viewUser.company_name}</p>
                <p><span className="font-semibold">Email:</span> {viewUser.email}</p>
                <p><span className="font-semibold">Plan:</span> {viewUser.plan}</p>
                <p><span className="font-semibold">Statut:</span> {getStatusLabel(viewUser.status)}</p>
                <p><span className="font-semibold">CV analyses:</span> {viewUser.cv_analyzed.toLocaleString()}</p>
                <p><span className="font-semibold">Revenus:</span> {viewUser.revenue.toLocaleString()} FCFA</p>
                <p>
                  <span className="font-semibold">Derniere activite:</span>{" "}
                  {viewUser.last_activity ? new Date(viewUser.last_activity).toLocaleString("fr-FR") : "-"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewUser(null)}
                className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg"
              >
                Fermer
              </button>
            </div>
          </div>
        )}

        <ConfirmModal
          open={Boolean(userToDelete)}
          title="Supprimer un utilisateur"
          message={
            userToDelete
              ? `Voulez-vous vraiment supprimer l'utilisateur ${userToDelete.email} ?`
              : ""
          }
          confirmText="Supprimer"
          loading={actionLoading}
          onConfirm={handleDelete}
          onCancel={() => setUserToDelete(null)}
        />
      </div>
    </DashboardLayout>
  );
}

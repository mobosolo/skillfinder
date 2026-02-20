import { DashboardLayout } from '../components/DashboardLayout';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Mail, Shield, Edit, Trash2, UserPlus } from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';

interface TeamMember {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Recruteur' | 'Viewer';
  date_added: string;
}

const rolesData = [ // Renamed to rolesData to avoid conflict with `roles` constant below
  {
    name: 'Admin',
    description: 'AccÃ¨s complet Ã  toutes les fonctionnalitÃ©s',
    permissions: ['GÃ©rer l\'Ã©quipe', 'GÃ©rer l\'abonnement', 'TÃ©lÃ©verser CV', 'Voir rÃ©sultats', 'GÃ©rer postes']
  },
  {
    name: 'Recruteur',
    description: 'Peut gÃ©rer les recrutements',
    permissions: ['TÃ©lÃ©verser CV', 'Voir rÃ©sultats', 'GÃ©rer postes', 'Shortlister candidats']
  },
  {
    name: 'Viewer',
    description: 'AccÃ¨s en lecture seule',
    permissions: ['Voir rÃ©sultats', 'Voir postes', 'Exporter rapports']
  }
];

export function TeamManagementPage() {
  const { user } = useAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'Recruteur' as TeamMember['role'] });
  const [memberToDelete, setMemberToDelete] = useState<TeamMember | null>(null);

  const fetchTeamMembers = async () => {
    if (!user?.token) return;
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/team', {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setTeamMembers(data);
      } else {
        throw new Error('Failed to fetch team members');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeamMembers();
  }, [user?.token]);

  useEffect(() => {
    if (editingMember) {
      setFormData({ name: editingMember.name, email: editingMember.email, role: editingMember.role });
    } else {
      setFormData({ name: '', email: '', role: 'Recruteur' });
    }
  }, [editingMember, showModal]);

  const handleModalOpen = (member: TeamMember | null = null) => {
    setEditingMember(member);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setEditingMember(null);
    setShowModal(false);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.token) return;

    const url = editingMember
      ? `http://localhost:3001/api/team/${editingMember.id}`
      : 'http://localhost:3001/api/team';
    const method = editingMember ? 'PUT' : 'POST';

    const body = editingMember ? JSON.stringify({ role: formData.role }) : JSON.stringify(formData);

    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`,
        },
        body,
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'An error occurred');
      }

      await fetchTeamMembers();
      handleModalClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setMemberToDelete(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!user?.token) return;

    try {
      const response = await fetch(`http://localhost:3001/api/team/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${user.token}` },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'An error occurred');
      }
      await fetchTeamMembers();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setMemberToDelete(null);
    }
  };
  
  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-purple-100 text-purple-700';
      case 'Recruteur':
        return 'bg-emerald-100 text-emerald-700';
      case 'Viewer':
        return 'bg-sky-100 text-sky-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };


  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-gray-900 mb-2">Gestion de l\'Ã©quipe RH</h1>
            <p className="text-gray-600">GÃ©rez les membres de votre Ã©quipe et leurs accÃ¨s</p>
          </div>
          <button
            onClick={() => handleModalOpen()}
            className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 justify-center"
          >
            <UserPlus size={20} />
            Inviter un membre
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Total membres</div>
            <div className="text-gray-900">{teamMembers.length}</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Administrateurs</div>
            <div className="text-gray-900">{teamMembers.filter(m => m.role === 'Admin').length}</div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <div className="text-gray-600 mb-2">Recruteurs</div>
            <div className="text-gray-900">{teamMembers.filter(m => m.role === 'Recruteur').length}</div>
          </div>
        </div>

        {/* Roles Info */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">RÃ´les et permissions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {rolesData.map((role, index) => (
              <div key={index} className="p-6 border border-gray-200 rounded-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-10 h-10 ${getRoleBadgeColor(role.name)} rounded-lg flex items-center justify-center`}>
                    <Shield size={20} />
                  </div>
                  <div>
                    <h3 className="text-gray-900">{role.name}</h3>
                    <p className="text-gray-600">{role.description}</p>
                  </div>
                </div>
                <ul className="space-y-2">
                  {role.permissions.map((permission, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-gray-600">
                      <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                      <span>{permission}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>


        {/* Team Members List */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Membres de l\'Ã©quipe</h2>
          {loading ? <p>Chargement...</p> : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="border-b border-gray-200">
                  <tr>
                    <th className="text-left text-gray-700 py-3 px-4">Nom</th>
                    <th className="text-left text-gray-700 py-3 px-4">Email</th>
                    <th className="text-left text-gray-700 py-3 px-4">RÃ´le</th>
                    <th className="text-left text-gray-700 py-3 px-4">Date d\'ajout</th>
                    <th className="text-left text-gray-700 py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teamMembers.map((member) => (
                    <tr key={member.id} className="border-b border-gray-100">
                      <td className="py-4 px-4">{member.name}</td>
                      <td className="py-4 px-4 text-gray-600">{member.email}</td>
                      <td className="py-4 px-4">
                        <span className={`px-3 py-1 rounded-full ${getRoleBadgeColor(member.role)}`}>{member.role}</span>
                      </td>
                      <td className="py-4 px-4 text-gray-600">{new Date(member.date_added).toLocaleDateString()}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => handleModalOpen(member)} className="p-2 text-sky-600 hover:bg-sky-50 rounded-lg transition-colors">
                            <Edit size={18} />
                          </button>
                          <button onClick={() => setMemberToDelete(member)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* Invite/Edit Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-8">
              <h2 className="text-gray-900 mb-6">{editingMember ? 'Modifier le membre' : 'Inviter un membre'}</h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-gray-700 mb-2">Nom complet</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    required
                    readOnly={!!editingMember}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    required
                    readOnly={!!editingMember}
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">RÃ´le</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as TeamMember['role'] })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  >
                    <option value="Admin">Admin</option>
                    <option value="Recruteur">Recruteur</option>
                    <option value="Viewer">Viewer</option>
                  </select>
                </div>
                {error && <p className="text-red-500">{error}</p>}
                <div className="flex gap-3">
                  <button type="submit" className="flex-1 py-3 bg-emerald-600 text-white rounded-lg">
                    {editingMember ? 'Enregistrer' : 'Envoyer l\'invitation'}
                  </button>
                  <button type="button" onClick={handleModalClose} className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-lg">
                    Annuler
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
        <ConfirmModal
          open={!!memberToDelete}
          title="Supprimer ce membre"
          message={
            memberToDelete
              ? `Confirmer la suppression du membre ${memberToDelete.email} ?`
              : ""
          }
          confirmText="Supprimer"
          onConfirm={() => {
            if (memberToDelete) {
              handleDelete(memberToDelete.id);
            }
          }}
          onCancel={() => setMemberToDelete(null)}
        />
      </div>
    </DashboardLayout>
  );
}


import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { 
  Activity,
  Filter,
  Search,
  Calendar,
  Download,
  Settings,
  CreditCard,
  LogIn,
  Upload,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ActivityLog {
  id: string;
  user: string;
  action: string;
  category: 'auth' | 'upload' | 'export' | 'settings' | 'payment' | 'system';
  severity: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  details: string;
  ip_address: string | null;
}

export function AdminActivityLogsPage() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  useEffect(() => {
    const fetchLogs = async () => {
      if (!user?.token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${apiBase}/api/admin/logs`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.message || 'Erreur lors du chargement des logs.');
        }
        const data: ActivityLog[] = await response.json();
        setLogs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue.');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [user?.token]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          log.details.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || log.category === filterCategory;
    const matchesSeverity = filterSeverity === 'all' || log.severity === filterSeverity;
    return matchesSearch && matchesCategory && matchesSeverity;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'auth':
        return LogIn;
      case 'upload':
        return Upload;
      case 'export':
        return Download;
      case 'settings':
        return Settings;
      case 'payment':
        return CreditCard;
      case 'system':
        return Activity;
      default:
        return Info;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'auth':
        return 'bg-blue-100 text-blue-600';
      case 'upload':
        return 'bg-[#10B981]/10 text-[#10B981]';
      case 'export':
        return 'bg-purple-100 text-purple-600';
      case 'settings':
        return 'bg-orange-100 text-orange-600';
      case 'payment':
        return 'bg-[#0EA5E9]/10 text-[#0EA5E9]';
      case 'system':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'success':
        return CheckCircle;
      case 'warning':
        return AlertTriangle;
      case 'error':
        return AlertTriangle;
      case 'info':
        return Info;
      default:
        return Info;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'success':
        return 'text-[#10B981]';
      case 'warning':
        return 'text-orange-500';
      case 'error':
        return 'text-red-500';
      case 'info':
        return 'text-[#0EA5E9]';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Journaux d'<span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">Activité</span>
            </h1>
            <p className="text-gray-600">Suivi en temps réel des actions sur la plateforme</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-2 font-semibold">
              <Download size={18} />
              Exporter les logs
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
        )}

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-[#10B981]/10 rounded-lg">
                <CheckCircle size={20} className="text-[#10B981]" />
              </div>
              <p className="text-sm text-gray-600">Succès</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {logs.filter(l => l.severity === 'success').length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-orange-100 rounded-lg">
                <AlertTriangle size={20} className="text-orange-500" />
              </div>
              <p className="text-sm text-gray-600">Avertissements</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {logs.filter(l => l.severity === 'warning').length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl p-4 shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle size={20} className="text-red-500" />
              </div>
              <p className="text-sm text-gray-600">Erreurs</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {logs.filter(l => l.severity === 'error').length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] rounded-xl p-4 shadow-sm text-white"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-white/20 rounded-lg">
                <Activity size={20} className="text-white" />
              </div>
              <p className="text-sm text-white/80">Total</p>
            </div>
            <p className="text-2xl font-bold">{logs.length}</p>
          </motion.div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Rechercher dans les logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent appearance-none"
              >
                <option value="all">Toutes catégories</option>
                <option value="auth">Authentification</option>
                <option value="upload">Upload</option>
                <option value="export">Export</option>
                <option value="settings">Paramètres</option>
                <option value="payment">Paiement</option>
                <option value="system">Système</option>
              </select>
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#10B981] focus:border-transparent appearance-none"
              >
                <option value="all">Tous niveaux</option>
                <option value="success">Succès</option>
                <option value="info">Information</option>
                <option value="warning">Avertissement</option>
                <option value="error">Erreur</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="space-y-1 p-2">
            {filteredLogs.map((log, index) => {
              const CategoryIcon = getCategoryIcon(log.category);
              const SeverityIcon = getSeverityIcon(log.severity);
              
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="p-4 rounded-xl hover:bg-gray-50 transition-colors border border-transparent hover:border-gray-200"
                >
                  <div className="flex items-start gap-4">
                    <div className="mt-1">
                      <SeverityIcon size={20} className={getSeverityColor(log.severity)} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="flex items-center gap-3">
                          <span className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${getCategoryColor(log.category)}`}>
                            <CategoryIcon size={14} />
                            {log.category === 'auth' && 'Auth'}
                            {log.category === 'upload' && 'Upload'}
                            {log.category === 'export' && 'Export'}
                            {log.category === 'settings' && 'Settings'}
                            {log.category === 'payment' && 'Payment'}
                            {log.category === 'system' && 'System'}
                          </span>
                          <span className="font-semibold text-gray-900">{log.action}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar size={14} />
                          {log.timestamp ? new Date(log.timestamp).toLocaleString('fr-FR') : '-'}
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">{log.details}</p>
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>Utilisateur: {log.user}</span>
                        <span>•</span>
                        <span>IP: {log.ip_address || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {loading && (
            <div className="text-center py-12 text-gray-500">Chargement...</div>
          )}

          {!loading && filteredLogs.length === 0 && (
            <div className="text-center py-12">
              <Activity size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">Aucun log trouvé</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

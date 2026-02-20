import { useEffect, useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { motion } from 'motion/react';
import { 
  Users, 
  FileText, 
  TrendingUp, 
  Activity, 
  DollarSign,
  UserCheck,
  Clock,
  AlertCircle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { useAuth } from '../context/AuthContext';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface OverviewResponse {
  totals: {
    users: number;
    cvs: number;
    revenue: number;
    activityRate: number;
  };
  monthly: Array<{ month: string; users: number; cvs: number; revenue: number }>;
  planDistribution: Array<{ name: string; value: number }>;
  recentActivity: Array<{ id: string; user: string; action: string; type: string; time: string }>;
}

const planColors: Record<string, string> = {
  Standard: '#0EA5E9',
  Pro: '#10B981',
  Enterprise: '#06b6d4'
};

const getMonthLabel = (monthKey: string) => {
  const [year, month] = monthKey.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('fr-FR', { month: 'short' }).replace('.', '');
};

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOverview = async () => {
      if (!user?.token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`${apiBase}/api/admin/overview`, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.message || 'Erreur lors du chargement des donnees admin.');
        }
        const data: OverviewResponse = await response.json();
        setOverview(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue.');
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, [user?.token]);

  const stats = overview
    ? [
        {
          icon: Users,
          label: 'Utilisateurs Total',
          value: overview.totals.users.toLocaleString(),
          change: '',
          trend: 'up',
          color: 'from-[#10B981] to-[#0EA5E9]'
        },
        {
          icon: FileText,
          label: 'CV Analyses',
          value: overview.totals.cvs.toLocaleString(),
          change: '',
          trend: 'up',
          color: 'from-[#0EA5E9] to-[#10B981]'
        },
        {
          icon: DollarSign,
          label: 'Revenus Mensuel',
          value: `${overview.totals.revenue.toLocaleString()} FCFA`,
          change: '',
          trend: 'up',
          color: 'from-[#10B981] to-[#0EA5E9]'
        },
        {
          icon: Activity,
          label: "Taux d'Activite",
          value: `${overview.totals.activityRate}%`,
          change: '',
          trend: 'up',
          color: 'from-[#0EA5E9] to-[#10B981]'
        }
      ]
    : [];

  const monthlyData = (overview?.monthly || []).map((item) => ({
    month: getMonthLabel(item.month),
    users: item.users,
    cvs: item.cvs,
    revenue: item.revenue
  }));

  const planDistribution = (overview?.planDistribution || []).map((plan) => ({
    ...plan,
    color: planColors[plan.name] || '#9ca3af'
  }));

  const recentActivity = overview?.recentActivity || [];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="text-center p-8 text-gray-600">Chargement...</div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Panneau d'<span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">Administration</span>
          </h1>
          <p className="text-gray-600">Vue d'ensemble de la plateforme SkillFinder</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} shadow-lg`}>
                    <Icon className="text-white" size={24} />
                  </div>
                  {stat.change && (
                    <span className="text-sm font-semibold text-[#10B981]">{stat.change}</span>
                  )}
                </div>
                <p className="text-gray-600 text-sm mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-6">Croissance des Utilisateurs</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#10B981" 
                  strokeWidth={3}
                  dot={{ fill: '#10B981', r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.5 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-6">Revenus Mensuels (FCFA)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9ca3af" />
                <YAxis stroke="#9ca3af" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'white', 
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#0EA5E9" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.6 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-6">Distribution des Plans</h3>
            <div className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={planDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {planDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-3 gap-4 mt-4">
              {planDistribution.map((plan, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }}></div>
                    <span className="text-sm text-gray-600">{plan.name}</span>
                  </div>
                  <p className="text-lg font-bold text-gray-900">{plan.value}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.7 }}
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-6">Activite Recente</h3>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={activity.id ?? index} className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className={`p-2 rounded-lg ${
                    activity.type === 'upload' ? 'bg-[#10B981]/10' :
                    activity.type === 'job' ? 'bg-[#0EA5E9]/10' :
                    'bg-orange-100'
                  }`}>
                    {activity.type === 'upload' && <FileText size={18} className="text-[#10B981]" />}
                    {activity.type === 'job' && <UserCheck size={18} className="text-[#0EA5E9]" />}
                    {activity.type === 'team' && <TrendingUp size={18} className="text-orange-600" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{activity.user}</p>
                    <p className="text-sm text-gray-600">{activity.action}</p>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Clock size={12} />
                    {activity.time ? new Date(activity.time).toLocaleString('fr-FR') : '-'}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.8 }}
          className="bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 rounded-2xl p-6 border border-[#10B981]/20"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white rounded-xl shadow-sm">
                <AlertCircle className="text-[#10B981]" size={24} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Statut du Systeme</h3>
                <p className="text-sm text-gray-600">Tous les services fonctionnent normalement</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-[#10B981] rounded-full animate-pulse"></div>
              <span className="text-sm font-semibold text-[#10B981]">En ligne</span>
            </div>
          </div>
        </motion.div>
      </div>
    </DashboardLayout>
  );
}

import { DashboardLayout } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  FileText, 
  TrendingUp, 
  Briefcase, 
  Users, 
  Upload, 
  Plus,
  ArrowRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useState, useEffect } from 'react';

interface Job {
  id: string;
  title: string;
  cv_received: number;
  shortlisted: number;
  date_created: string;
  status: 'open' | 'closed';
}

interface Subscription {
  cv_quota_limit: number;
  cv_quota_used: number;
}

export function DashboardPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.token) {
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        const [jobsResponse, subResponse] = await Promise.all([
          fetch('http://localhost:3001/api/jobs', {
            headers: { Authorization: `Bearer ${user.token}` },
          }),
          fetch('http://localhost:3001/api/subscriptions/current', {
            headers: { Authorization: `Bearer ${user.token}` },
          }),
        ]);

        if (jobsResponse.ok) {
          const jobsData = await jobsResponse.json();
          setJobs(jobsData);
        }

        if (subResponse.ok) {
          const subData = await subResponse.json();
          setSubscription(subData);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?.token]);

  const openJobsCount = jobs.filter(job => job.status === 'open').length;
  const totalCvReceived = jobs.reduce((sum, job) => sum + job.cv_received, 0);
  const totalShortlisted = jobs.reduce((sum, job) => sum + job.shortlisted, 0);
  const hasUnlimitedCv = subscription?.cv_quota_limit === -1;
  const cvsRemaining = subscription
    ? hasUnlimitedCv
      ? null
      : subscription.cv_quota_limit - subscription.cv_quota_used
    : 0;
  
  const recentJobs = jobs.slice(0, 3);

  const chartData = jobs.map(job => ({
    name: job.title.substring(0, 10) + '...',
    cvs: job.cv_received
  }));

  if (loading) {
    return <DashboardLayout><div>Chargement...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-gray-900 mb-2">
            Bienvenue, {user?.company_name}
          </h1>
          <p className="text-gray-600">
            Voici un aperçu de votre activité de recrutement ce mois-ci
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-50 rounded-lg flex items-center justify-center">
                <FileText className="text-emerald-600" size={24} />
              </div>
            </div>
            <div className="text-gray-900 mb-1">{totalCvReceived}</div>
            <div className="text-gray-600">CV analysés ce mois</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-sky-100 to-sky-50 rounded-lg flex items-center justify-center">
                <FileText className="text-sky-600" size={24} />
              </div>
            </div>
            <div className="text-gray-900 mb-1">{hasUnlimitedCv ? 'Illimité' : cvsRemaining}</div>
            <div className="text-gray-600">CV restants</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-50 rounded-lg flex items-center justify-center">
                <Briefcase className="text-purple-600" size={24} />
              </div>
            </div>
            <div className="text-gray-900 mb-1">{openJobsCount}</div>
            <div className="text-gray-600">Postes ouverts</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white p-6 rounded-xl border border-gray-200 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-orange-50 rounded-lg flex items-center justify-center">
                <Users className="text-orange-600" size={24} />
              </div>
            </div>
            <div className="text-gray-900 mb-1">{totalShortlisted}</div>
            <div className="text-gray-600">Candidats shortlistés</div>
          </motion.div>
        </div>

        {/* Chart */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="bg-white p-6 rounded-xl border border-gray-200"
        >
          <h2 className="text-gray-900 mb-6">CV reçus par poste</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#fff', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="cvs" fill="#10B981" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-gray-900 mb-6">Actions rapides</h2>
            <div className="space-y-3">
              <Link
                to="/jobs"
                className="flex items-center justify-between p-4 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center">
                    <Plus className="text-white" size={20} />
                  </div>
                  <span className="text-gray-900">Ajouter un poste</span>
                </div>
                <ArrowRight className="text-emerald-600" size={20} />
              </Link>

              <Link
                to="/upload"
                className="flex items-center justify-between p-4 bg-sky-50 rounded-lg hover:bg-sky-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-sky-600 rounded-lg flex items-center justify-center">
                    <Upload className="text-white" size={20} />
                  </div>
                  <span className="text-gray-900">Téléverser des CV</span>
                </div>
                <ArrowRight className="text-sky-600" size={20} />
              </Link>

              <Link
                to="/results"
                className="flex items-center justify-between p-4 bg-purple-50 rounded-lg hover:bg-purple-100 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-600 rounded-lg flex items-center justify-center">
                    <FileText className="text-white" size={20} />
                  </div>
                  <span className="text-gray-900">Voir les analyses récentes</span>
                </div>
                <ArrowRight className="text-purple-600" size={20} />
              </Link>
            </div>
          </div>

          {/* Recent Analyses */}
          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-gray-900 mb-6">Analyses récentes</h2>
            <div className="space-y-4">
              {recentJobs.map((job) => (
                <div key={job.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start justify-between mb-2">
                    <div className="text-gray-900">{job.title}</div>
                    <span className="text-gray-500">{new Date(job.date_created).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between text-gray-600">
                    <span>{job.cv_received} candidats</span>
                    <span className="text-emerald-600">{job.shortlisted} shortlistés</span>
                  </div>
                </div>
              ))}
              <Link
                to="/jobs"
                className="block text-center py-3 text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                Voir toutes les analyses
              </Link>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

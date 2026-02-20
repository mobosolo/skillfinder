import { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Upload, 
  FileText, 
  Briefcase, 
  CreditCard, 
  Users, 
  Settings, 
  LogOut,
  Menu,
  X,
  Shield,
  Activity,
  UserCog
} from 'lucide-react';
import { useState } from 'react';
import { Logo } from './Logo';

interface DashboardLayoutProps {
  children: ReactNode;
}

const menuItems = [
  { icon: LayoutDashboard, label: 'Tableau de bord', path: '/dashboard' },
  { icon: Upload, label: 'Téléverser CV', path: '/upload' },
  { icon: FileText, label: 'Résultats', path: '/results' },
  { icon: Briefcase, label: 'Postes', path: '/jobs' },
  { icon: CreditCard, label: 'Abonnement', path: '/subscription-management' },
  { icon: Users, label: 'Équipe RH', path: '/team' },
  { icon: Settings, label: 'Paramètres', path: '/settings' }
];

const adminMenuItems = [
  { icon: Shield, label: 'Admin Dashboard', path: '/admin' },
  { icon: UserCog, label: 'Gestion Utilisateurs', path: '/admin/users' },
  { icon: Activity, label: "Logs d'Activité", path: '/admin/logs' }
];

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 z-30 shadow-sm">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <motion.div
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.2 }}
          >
            <Logo size="md" />
          </motion.div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 text-[#10B981] shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-[#10B981]'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            );
          })}
          {user?.isAdmin && adminMenuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <Link
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 text-[#10B981] shadow-sm'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-[#10B981]'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              </motion.div>
            );
          })}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-gray-200">
          <div className="mb-3 p-4 bg-gradient-to-r from-[#10B981]/5 to-[#0EA5E9]/5 rounded-xl border border-[#10B981]/10">
            <div className="font-semibold text-gray-900">{user?.company_name ?? user?.company}</div>
            <div className="text-sm text-gray-600 truncate">{user?.email}</div>
            <div className="mt-2 inline-flex items-center px-3 py-1 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-lg text-sm font-semibold">
              Plan {user?.plan}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all w-full font-medium"
          >
            <LogOut size={20} />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-lg border-b border-gray-200 flex items-center justify-between px-4 z-30 shadow-sm">
        <Logo size="sm" />
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-gray-700 hover:text-[#10B981] transition-colors"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="md:hidden fixed inset-0 bg-white z-20 pt-16"
        >
          <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 text-[#10B981]'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-[#10B981]'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            {user?.isAdmin && adminMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                    isActive
                      ? 'bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 text-[#10B981]'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-[#10B981]'
                  }`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t border-gray-200 absolute bottom-0 left-0 right-0 bg-white">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all w-full font-medium"
            >
              <LogOut size={20} />
              <span>Déconnexion</span>
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Content */}
      <main className="md:ml-64 pt-16 md:pt-0">
        <div className="p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}


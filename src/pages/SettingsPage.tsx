import { DashboardLayout } from '../components/DashboardLayout';
import { useEffect, useRef, useState } from 'react';
import { Building2, Mail, Save, Upload } from 'lucide-react';
import { useCompanyData } from '../hooks/useCompanyData';

const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function SettingsPage() {
  const { companyData, loading, error, updateCompanyInfo, uploadCompanyLogo } = useCompanyData();
  const [formData, setFormData] = useState({
    company_name: '',
    email: '',
    sector: '',
    company_size: ''
  });
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (companyData) {
      setFormData({
        company_name: companyData.company_name ?? '',
        email: companyData.email ?? '',
        sector: companyData.sector ?? '',
        company_size: companyData.company_size ?? ''
      });
    }
  }, [companyData]);

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await uploadCompanyLogo(file);
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage(null);
    setSaving(true);
    try {
      await updateCompanyInfo({
        company_name: formData.company_name,
        sector: formData.sector || null,
        company_size: formData.company_size || null
      });
      setSuccessMessage('Paramètres enregistrés avec succès.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-gray-900 mb-2">Paramètres de l'entreprise</h1>
          <p className="text-gray-600">
            Gérez les informations et paramètres de votre entreprise
          </p>
        </div>

        {successMessage && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Logo de l'entreprise</h2>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center overflow-hidden">
              {companyData?.logo_url ? (
                <img
                  src={`${apiBase}${companyData.logo_url}`}
                  alt="Logo"
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="text-gray-400" size={48} />
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={handleLogoClick}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 mb-2"
                disabled={loading}
              >
                <Upload size={20} />
                Téléverser un logo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoChange}
              />
              <p className="text-gray-500">
                Format recommandé: PNG ou JPG, 400x400px minimum
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Informations de l'entreprise</h2>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-700 mb-2">
                  Nom de l'entreprise
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Email de contact
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={formData.email}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                    readOnly
                  />
                </div>
                <p className="text-gray-500 mt-2">
                  L'email de contact est géré par l'administrateur de votre compte.
                </p>
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Secteur d'activité
                </label>
                <input
                  type="text"
                  value={formData.sector}
                  onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ex: Technologie, Finance..."
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">
                  Taille de l'entreprise
                </label>
                <select
                  value={formData.company_size}
                  onChange={(e) => setFormData({ ...formData, company_size: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">Sélectionnez</option>
                  <option value="1-10">1-10 employés</option>
                  <option value="11-50">11-50 employés</option>
                  <option value="51-200">51-200 employés</option>
                  <option value="201-500">201-500 employés</option>
                  <option value="500+">500+ employés</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={saving || loading}
              >
                <Save size={20} />
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-gray-900 mb-2">Clés API</h2>
              <p className="text-gray-600">
                Pour intégrer SkillFinder dans vos outils RH (Plan Enterprise uniquement)
              </p>
            </div>
            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg">
              Plan Enterprise
            </span>
          </div>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
            Bientôt disponible.
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Préférences de notification</h2>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
            Bientôt disponible.
          </div>
        </div>

        <div className="bg-white rounded-xl border-2 border-red-200 p-8">
          <h2 className="text-red-900 mb-6">Zone de danger</h2>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-sm">
            Bientôt disponible.
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

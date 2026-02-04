import { DashboardLayout } from '../components/DashboardLayout';
import { useState } from 'react';
import { Building2, Mail, Key, Save, Upload } from 'lucide-react';

export function SettingsPage() {
  const [companyData, setCompanyData] = useState({
    name: 'TechCorp',
    email: 'contact@techcorp.com',
    domain: 'techcorp.com',
    apiKey: 'sk_live_••••••••••••••••••••••••••••'
  });

  const [logo, setLogo] = useState<string | null>(null);

  const handleLogoUpload = () => {
    // Simulate logo upload
    setLogo('https://images.unsplash.com/photo-1549924231-f129b911e442?w=200&h=200&fit=crop');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Paramètres enregistrés avec succès !');
  };

  const generateNewApiKey = () => {
    const newKey = 'sk_live_' + Math.random().toString(36).substring(2, 15);
    setCompanyData({ ...companyData, apiKey: newKey });
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-gray-900 mb-2">Paramètres de l'entreprise</h1>
          <p className="text-gray-600">
            Gérez les informations et paramètres de votre entreprise
          </p>
        </div>

        {/* Company Logo */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Logo de l'entreprise</h2>
          <div className="flex items-center gap-6">
            <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center overflow-hidden">
              {logo ? (
                <img src={logo} alt="Logo" className="w-full h-full object-cover" />
              ) : (
                <Building2 className="text-gray-400" size={48} />
              )}
            </div>
            <div>
              <button
                onClick={handleLogoUpload}
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2 mb-2"
              >
                <Upload size={20} />
                Téléverser un logo
              </button>
              <p className="text-gray-500">
                Format recommandé: PNG ou JPG, 400x400px minimum
              </p>
            </div>
          </div>
        </div>

        {/* Company Information */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Informations de l'entreprise</h2>
          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Name */}
              <div>
                <label className="block text-gray-700 mb-2">
                  Nom de l'entreprise
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={companyData.name}
                    onChange={(e) => setCompanyData({...companyData, name: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Company Email */}
              <div>
                <label className="block text-gray-700 mb-2">
                  Email de contact
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={companyData.email}
                    onChange={(e) => setCompanyData({...companyData, email: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Email Domain */}
              <div className="md:col-span-2">
                <label className="block text-gray-700 mb-2">
                  Domaine email de l'entreprise
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={companyData.domain}
                    onChange={(e) => setCompanyData({...companyData, domain: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="entreprise.com"
                  />
                </div>
                <p className="text-gray-500 mt-2">
                  Seuls les emails avec ce domaine pourront rejoindre votre équipe
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-2"
              >
                <Save size={20} />
                Enregistrer les modifications
              </button>
            </div>
          </form>
        </div>

        {/* API Keys (Enterprise Only) */}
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

          <div className="space-y-4">
            <div>
              <label className="block text-gray-700 mb-2">
                Clé API de production
              </label>
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={companyData.apiKey}
                    readOnly
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-gray-50"
                  />
                </div>
                <button
                  onClick={generateNewApiKey}
                  className="px-6 py-3 bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors whitespace-nowrap"
                >
                  Regénérer
                </button>
              </div>
              <p className="text-red-600 mt-2 text-sm">
                ⚠️ Ne partagez jamais votre clé API. Elle donne accès complet à votre compte.
              </p>
            </div>

            {/* API Documentation Link */}
            <div className="p-4 bg-sky-50 border border-sky-200 rounded-lg">
              <h3 className="text-gray-900 mb-2">Documentation API</h3>
              <p className="text-gray-600 mb-3">
                Consultez notre documentation pour intégrer l'API SkillFinder dans vos applications.
              </p>
              <a
                href="#"
                className="text-sky-600 hover:text-sky-700 transition-colors"
              >
                Voir la documentation →
              </a>
            </div>
          </div>
        </div>

        {/* Notifications Settings */}
        <div className="bg-white rounded-xl border border-gray-200 p-8">
          <h2 className="text-gray-900 mb-6">Préférences de notification</h2>
          <div className="space-y-4">
            <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <div>
                <div className="text-gray-900 mb-1">Analyses terminées</div>
                <div className="text-gray-600">Recevoir un email quand l'analyse est terminée</div>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <div>
                <div className="text-gray-900 mb-1">Nouveaux candidats shortlistés</div>
                <div className="text-gray-600">Notification pour chaque nouveau candidat shortlisté</div>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <div>
                <div className="text-gray-900 mb-1">Quota d'abonnement</div>
                <div className="text-gray-600">Alerte quand vous atteignez 80% de votre quota mensuel</div>
              </div>
              <input
                type="checkbox"
                defaultChecked
                className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <div>
                <div className="text-gray-900 mb-1">Newsletter produit</div>
                <div className="text-gray-600">Recevoir les actualités et nouvelles fonctionnalités</div>
              </div>
              <input
                type="checkbox"
                className="w-5 h-5 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
              />
            </label>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-white rounded-xl border-2 border-red-200 p-8">
          <h2 className="text-red-900 mb-6">Zone de danger</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
              <div>
                <div className="text-gray-900 mb-1">Supprimer toutes les données</div>
                <div className="text-gray-600">Supprimer tous les CV et résultats d'analyse</div>
              </div>
              <button className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                Supprimer
              </button>
            </div>

            <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
              <div>
                <div className="text-gray-900 mb-1">Supprimer le compte</div>
                <div className="text-gray-600">Supprimer définitivement votre compte entreprise</div>
              </div>
              <button className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
                Supprimer le compte
              </button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
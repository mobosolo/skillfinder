import { Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

const plans = [
  {
    id: 'standard',
    name: 'Standard',
    price: '25 000',
    period: 'mois',
    gradient: 'from-[#0EA5E9] to-[#0EA5E9]',
    features: [
      '2 000 CV / mois',
      'Upload par lot de 500',
      'Tableau de bord complet',
      '3 utilisateurs RH',
      'Support par email',
      'Export PDF/Excel'
    ]
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '50 000',
    period: 'mois',
    gradient: 'from-[#10B981] to-[#0EA5E9]',
    popular: true,
    features: [
      '10 000 CV / mois',
      'Upload par lot de 5 000',
      'IA avancée',
      'Export PDF/Excel',
      '10 utilisateurs RH',
      'Support prioritaire',
      'Rapports personnalisés',
      'Intégrations avancées'
    ]
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: '100 000',
    period: 'mois',
    gradient: 'from-[#10B981] to-[#0EA5E9]',
    features: [
      'Jusqu\'à 25 000 CV d\'un coup',
      'CV illimités par mois',
      'API entreprise',
      'Support dédié 24/7',
      'Formation RH',
      'Utilisateurs illimités',
      'SLA garanti',
      'Déploiement on-premise disponible'
    ]
  }
];

export function Pricing() {
  const [isAnnual, setIsAnnual] = useState(false);

  return (
    <section id="tarifs" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-white via-gray-50 to-white relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#0EA5E9]/5 rounded-full blur-3xl"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-12"
        >
          <div className="inline-block px-4 py-2 bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 rounded-full text-[#10B981] mb-4 font-semibold">
            Tarifs
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Tarifs{' '}
            <span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">
              transparents
            </span>
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Choisissez le plan qui correspond à vos besoins de recrutement.
          </p>

          {/* Billing Toggle */}
          <div className="inline-flex items-center gap-3 p-1.5 bg-gray-100 rounded-xl shadow-inner">
            <button
              onClick={() => setIsAnnual(false)}
              className={`px-6 py-2.5 rounded-lg transition-all font-medium ${
                !isAnnual ? 'bg-white text-gray-900 shadow-md' : 'text-gray-600'
              }`}
            >
              Mensuel
            </button>
            <button
              onClick={() => setIsAnnual(true)}
              className={`px-6 py-2.5 rounded-lg transition-all font-medium ${
                isAnnual ? 'bg-white text-gray-900 shadow-md' : 'text-gray-600'
              }`}
            >
              Annuel
              <span className="ml-2 px-2.5 py-0.5 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-md text-sm font-semibold">
                -2 mois
              </span>
            </button>
          </div>
        </motion.div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className={`relative bg-white rounded-2xl p-8 ${
                plan.popular 
                  ? 'shadow-2xl ring-2 ring-[#10B981] scale-105' 
                  : 'shadow-lg hover:shadow-xl border border-gray-100'
              } transition-all`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-full font-semibold flex items-center gap-1 shadow-lg">
                  <Sparkles size={16} />
                  Plus populaire
                </div>
              )}

              {/* Plan Name */}
              <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
              <div className={`h-1 w-16 bg-gradient-to-r ${plan.gradient} rounded-full mb-6`}></div>

              {/* Price */}
              <div className="mb-8">
                <div className="flex items-baseline gap-2">
                  <span className={`text-5xl font-bold bg-gradient-to-r ${plan.gradient} bg-clip-text text-transparent`}>
                    {plan.price}
                  </span>
                  <span className="text-gray-600 font-medium">FCFA</span>
                </div>
                <span className="text-gray-500">/{plan.period}</span>
                {isAnnual && (
                  <div className="text-sm text-[#10B981] font-semibold mt-2">
                    Soit {parseInt(plan.price.replace(/\s/g, '')) * 10} FCFA/an
                  </div>
                )}
              </div>

              {/* Features */}
              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <div className={`p-1 rounded-full bg-gradient-to-r ${plan.gradient}`}>
                      <Check className="text-white" size={14} />
                    </div>
                    <span className="text-gray-700 leading-tight">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA Button */}
              <Link 
                to="/signup" 
                className={`block w-full py-3.5 bg-gradient-to-r ${plan.gradient} text-white rounded-xl transition-all hover:shadow-xl hover:scale-105 text-center font-semibold`}
              >
                Choisir ce plan
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Enterprise Note */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="mt-16 text-center"
        >
          <div className="inline-block px-8 py-4 bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 rounded-2xl border border-[#10B981]/20">
            <p className="text-gray-700 font-medium">
              Besoin d'un plan sur mesure ?{' '}
              <a href="#contact" className="text-[#10B981] hover:text-[#0EA5E9] font-semibold underline underline-offset-4">
                Contactez notre équipe commerciale
              </a>
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

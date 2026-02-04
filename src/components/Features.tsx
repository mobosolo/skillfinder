import { Zap, Brain, Upload, BarChart3, Code, Download } from 'lucide-react';
import { motion } from 'motion/react';

const features = [
  {
    icon: Zap,
    title: 'Analyse instantanée des CV',
    description: 'Traitement en temps réel de milliers de CV avec des résultats immédiats.',
    gradient: 'from-[#10B981] to-[#0EA5E9]'
  },
  {
    icon: Brain,
    title: 'Scoring intelligent',
    description: 'Algorithme IA avancé qui évalue chaque candidat avec précision de 0 à 100.',
    gradient: 'from-[#0EA5E9] to-[#10B981]'
  },
  {
    icon: Upload,
    title: 'Upload massif (25k CV)',
    description: 'Téléversez jusqu\'à 25 000 CV d\'un coup pour les grandes campagnes de recrutement.',
    gradient: 'from-[#10B981] to-[#0EA5E9]'
  },
  {
    icon: BarChart3,
    title: 'Tableau de bord RH',
    description: 'Interface intuitive pour gérer vos recrutements et suivre vos métriques.',
    gradient: 'from-[#0EA5E9] to-[#10B981]'
  },
  {
    icon: Code,
    title: 'API intégrable',
    description: 'Intégrez notre solution directement dans vos outils RH existants.',
    gradient: 'from-[#10B981] to-[#0EA5E9]'
  },
  {
    icon: Download,
    title: 'Export des résultats',
    description: 'Exportez vos analyses en PDF ou Excel pour partager avec votre équipe.',
    gradient: 'from-[#0EA5E9] to-[#10B981]'
  }
];

export function Features() {
  return (
    <section id="fonctionnalites" className="py-20 px-4 sm:px-6 lg:px-8 bg-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-[#10B981]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-[#0EA5E9]/5 rounded-full blur-3xl"></div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <div className="inline-block px-4 py-2 bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 rounded-full text-[#10B981] mb-4 font-semibold">
            Fonctionnalités
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Fonctionnalités{' '}
            <span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">
              puissantes
            </span>
          </h2>
          <p className="text-lg text-gray-600">
            Tout ce dont vous avez besoin pour automatiser et optimiser votre processus de présélection.
          </p>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02, transition: { duration: 0.2 } }}
                className="group p-8 bg-white border-2 border-gray-100 rounded-2xl hover:border-[#10B981]/30 hover:shadow-2xl transition-all relative overflow-hidden"
              >
                {/* Gradient overlay on hover */}
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                
                <div className={`relative w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                  <Icon className="text-white" size={26} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#10B981] transition-colors">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
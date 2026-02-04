import { Upload, Brain, Check } from 'lucide-react';
import { motion } from 'motion/react';

const steps = [
  {
    icon: Upload,
    number: '01',
    title: 'Téléversez vos CV',
    description: 'Uploadez vos CV en masse via notre interface simple ou notre API.'
  },
  {
    icon: Brain,
    number: '02',
    title: 'L\'IA analyse',
    description: 'Notre algorithme extrait et analyse automatiquement toutes les informations clés.'
  },
  {
    icon: Check,
    number: '03',
    title: 'Obtenez les résultats',
    description: 'Recevez instantanément un classement avec scores et recommandations.'
  }
];

export function HowItWorks() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-3xl mx-auto mb-16"
        >
          <h2 className="text-gray-900 mb-4">
            Comment ça marche
          </h2>
          <p className="text-gray-600">
            Trois étapes simples pour révolutionner votre processus de recrutement.
          </p>
        </motion.div>

        {/* Steps */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div 
                key={index} 
                className="relative"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
              >
                {/* Connector Line */}
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 bg-emerald-200"></div>
                )}
                
                <motion.div 
                  className="relative bg-white p-8 rounded-xl shadow-sm text-center"
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                >
                  {/* Number Badge */}
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-8 h-8 bg-emerald-600 text-white rounded-full flex items-center justify-center">
                    {step.number}
                  </div>
                  
                  {/* Icon */}
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-sky-100 rounded-full flex items-center justify-center mx-auto mb-4 mt-4">
                    <Icon className="text-emerald-600" size={28} />
                  </div>
                  
                  <h3 className="text-gray-900 mb-3">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Score Example */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm"
        >
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-700">Exemple de score candidat</span>
              <span className="text-emerald-600">87/100</span>
            </div>
            <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-gradient-to-r from-sky-500 to-emerald-500 rounded-full"
                initial={{ width: 0 }}
                whileInView={{ width: '87%' }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.3 }}
              ></motion.div>
            </div>
          </div>
          <p className="text-gray-600">
            Chaque candidat reçoit un score précis basé sur l'adéquation avec le poste, les compétences requises et l'expérience.
          </p>
        </motion.div>
      </div>
    </section>
  );
}
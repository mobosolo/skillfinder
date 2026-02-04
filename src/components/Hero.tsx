import { ArrowRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { AnimatedBlob } from './AnimatedBlob';

export function Hero() {
  return (
    <section id="home" className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[#10B981]/5 via-white to-[#0EA5E9]/5 overflow-hidden">
      {/* Animated Blobs */}
      <AnimatedBlob 
        color="linear-gradient(135deg, #10B981 0%, #0EA5E9 100%)"
        size="500px"
        position={{ top: '-10%', right: '-10%' }}
        delay={0}
      />
      <AnimatedBlob 
        color="linear-gradient(135deg, #0EA5E9 0%, #10B981 100%)"
        size="400px"
        position={{ bottom: '10%', left: '-5%' }}
        delay={2}
      />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#10B981]/10 to-[#0EA5E9]/10 backdrop-blur-sm rounded-full text-[#10B981] mb-6 border border-[#10B981]/20"
          >
            <span className="w-2 h-2 bg-[#10B981] rounded-full animate-pulse"></span>
            <span className="font-medium">Propulsé par l'Intelligence Artificielle</span>
          </motion.div>

          {/* Main Heading */}
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6 leading-tight"
          >
            Automatisez la présélection de{' '}
            <span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">
              CV avec l'IA
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Analysez jusqu'à <span className="font-semibold text-[#10B981]">25 000 CV</span> en un seul téléversement. Gagnez du temps, réduisez les biais et trouvez les meilleurs talents instantanément.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
          >
            <Link 
              to="/signup" 
              className="px-8 py-4 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-xl hover:shadow-2xl hover:shadow-[#10B981]/30 transition-all hover:scale-105 flex items-center gap-2 w-full sm:w-auto justify-center font-semibold"
            >
              Commencer gratuitement
              <ArrowRight size={20} />
            </Link>
            <button className="px-8 py-4 bg-white text-gray-700 border-2 border-gray-200 rounded-xl hover:border-[#10B981] hover:text-[#10B981] transition-all hover:scale-105 flex items-center gap-2 w-full sm:w-auto justify-center shadow-sm font-semibold group">
              <Play size={20} className="group-hover:text-[#10B981]" />
              Voir la démo
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-3xl mx-auto pt-8 border-t border-gray-200/50"
          >
            <div className="group hover:scale-105 transition-transform">
              <div className="text-4xl font-bold bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent mb-2">25 000+</div>
              <div className="text-gray-600 font-medium">CV analysés par lot</div>
            </div>
            <div className="group hover:scale-105 transition-transform">
              <div className="text-4xl font-bold bg-gradient-to-r from-[#0EA5E9] to-[#10B981] bg-clip-text text-transparent mb-2">90%</div>
              <div className="text-gray-600 font-medium">Gain de temps RH</div>
            </div>
            <div className="group hover:scale-105 transition-transform">
              <div className="text-4xl font-bold bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent mb-2">98%</div>
              <div className="text-gray-600 font-medium">Précision IA</div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
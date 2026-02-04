import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Logo } from './Logo';

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 z-50 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center hover:opacity-90 transition-opacity">
            <Logo size="md" />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#home" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
              Accueil
            </a>
            <a href="#fonctionnalites" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
              Fonctionnalités
            </a>
            <a href="#tarifs" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
              Tarifs
            </a>
            <a href="#temoignages" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
              Témoignages
            </a>
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link 
              to="/login" 
              className="px-4 py-2 text-gray-700 hover:text-[#10B981] transition-colors font-medium"
            >
              Connexion
            </Link>
            <Link 
              to="/signup" 
              className="px-5 py-2.5 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-lg hover:shadow-lg hover:scale-105 transition-all duration-200 font-medium"
            >
              Commencer
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-[#10B981] transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-4 border-t border-gray-200/50">
                <div className="flex flex-col gap-4">
                  <a href="#home" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
                    Accueil
                  </a>
                  <a href="#fonctionnalites" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
                    Fonctionnalités
                  </a>
                  <a href="#tarifs" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
                    Tarifs
                  </a>
                  <a href="#temoignages" className="text-gray-600 hover:text-[#10B981] transition-colors font-medium">
                    Témoignages
                  </a>
                  <div className="flex flex-col gap-3 pt-2 border-t border-gray-200/50">
                    <Link to="/login" className="px-4 py-2 text-gray-700 hover:text-[#10B981] transition-colors text-center font-medium">
                      Connexion
                    </Link>
                    <Link to="/signup" className="px-5 py-2.5 bg-gradient-to-r from-[#10B981] to-[#0EA5E9] text-white rounded-lg hover:shadow-lg transition-all duration-200 text-center font-medium">
                      Commencer
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  );
}
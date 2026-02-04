import { Facebook, Twitter, Linkedin, Mail } from 'lucide-react';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer id="contact" className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-300 relative overflow-hidden">
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#10B981]/5 to-[#0EA5E9]/5 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-1">
            <div className="mb-6">
              <Logo size="md" />
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              La solution IA pour automatiser votre présélection de CV et trouver les meilleurs talents.
            </p>
            <div className="flex gap-4">
              <a 
                href="#" 
                className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gradient-to-r hover:from-[#10B981] hover:to-[#0EA5E9] hover:text-white transition-all duration-200"
              >
                <Facebook size={20} />
              </a>
              <a 
                href="#" 
                className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gradient-to-r hover:from-[#10B981] hover:to-[#0EA5E9] hover:text-white transition-all duration-200"
              >
                <Twitter size={20} />
              </a>
              <a 
                href="#" 
                className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gradient-to-r hover:from-[#10B981] hover:to-[#0EA5E9] hover:text-white transition-all duration-200"
              >
                <Linkedin size={20} />
              </a>
              <a 
                href="#" 
                className="p-2 rounded-lg bg-gray-800 text-gray-400 hover:bg-gradient-to-r hover:from-[#10B981] hover:to-[#0EA5E9] hover:text-white transition-all duration-200"
              >
                <Mail size={20} />
              </a>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-white font-semibold mb-5">Produit</h4>
            <ul className="space-y-3">
              <li><a href="#fonctionnalites" className="text-gray-400 hover:text-[#10B981] transition-colors">Fonctionnalités</a></li>
              <li><a href="#tarifs" className="text-gray-400 hover:text-[#10B981] transition-colors">Tarifs</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">API Docs</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">Intégrations</a></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white font-semibold mb-5">Support</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-[#0EA5E9] transition-colors">Centre d'aide</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#0EA5E9] transition-colors">Documentation</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#0EA5E9] transition-colors">Contact</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#0EA5E9] transition-colors">Formation</a></li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-semibold mb-5">Légal</h4>
            <ul className="space-y-3">
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">Conditions d'utilisation</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">Politique de confidentialité</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">Mentions légales</a></li>
              <li><a href="#" className="text-gray-400 hover:text-[#10B981] transition-colors">Partenaires</a></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-800/50 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 font-medium">
            © 2026 <span className="text-[#10B981]">SkillFinder</span>. Tous droits réservés.
          </p>
          <div className="flex gap-6 text-gray-400">
            <a href="#" className="hover:text-[#10B981] transition-colors">Conditions</a>
            <a href="#" className="hover:text-[#0EA5E9] transition-colors">Confidentialité</a>
            <a href="#" className="hover:text-[#10B981] transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
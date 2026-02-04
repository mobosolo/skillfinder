import { Star, Quote } from 'lucide-react';
import { motion } from 'motion/react';
import { Logo } from './Logo';

const testimonials = [
  {
    name: 'Marie Kouassi',
    role: 'Directrice RH',
    company: 'TechCorp Abidjan',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop',
    content: 'SkillFinder a transformé notre processus de recrutement. Nous avons réduit de 80% le temps consacré à la présélection des CV.',
    rating: 5
  },
  {
    name: 'Jean-Baptiste Diallo',
    role: 'Responsable Recrutement',
    company: 'BankGroup UEMOA',
    image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop',
    content: 'L\'analyse IA est impressionnante. Nous avons traité 15 000 CV en une journée pour notre campagne annuelle. Un gain de temps incroyable.',
    rating: 5
  },
  {
    name: 'Aïcha Traoré',
    role: 'CEO',
    company: 'StartHub Dakar',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop',
    content: 'Le scoring intelligent nous aide à identifier les meilleurs talents rapidement. L\'équipe support est également très réactive.',
    rating: 5
  }
];

export function Testimonials() {
  return (
    <section id="temoignages" className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
      {/* Decorative Elements */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#10B981]/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#0EA5E9]/5 rounded-full blur-3xl"></div>
      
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
            Témoignages
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Ils nous font{' '}
            <span className="bg-gradient-to-r from-[#10B981] to-[#0EA5E9] bg-clip-text text-transparent">
              confiance
            </span>
          </h2>
          <p className="text-lg text-gray-600">
            Découvrez comment les entreprises B2B optimisent leur recrutement avec SkillFinder.
          </p>
        </motion.div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all border border-gray-100 relative"
            >
              {/* Quote Icon */}
              <div className="absolute top-6 right-6 text-[#10B981]/10">
                <Quote size={48} />
              </div>

              {/* Rating */}
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="text-yellow-400 fill-yellow-400" size={18} />
                ))}
              </div>

              {/* Content */}
              <p className="text-gray-700 mb-6 leading-relaxed relative z-10">
                "{testimonial.content}"
              </p>

              {/* Author */}
              <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-14 h-14 rounded-full object-cover ring-2 ring-[#10B981]/20"
                />
                <div>
                  <div className="font-semibold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">
                    {testimonial.role}
                  </div>
                  <div className="text-sm text-[#10B981] font-medium">
                    {testimonial.company}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Trusted Companies */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center"
        >
          <p className="text-gray-500 mb-8 font-medium">Utilisé par plus de 150 entreprises en Afrique de l'Ouest</p>
          <div className="flex flex-wrap items-center justify-center gap-12 opacity-40">
            <motion.div whileHover={{ scale: 1.1, opacity: 1 }} className="transition-opacity">
              <Logo size="md" />
            </motion.div>
            <div className="text-2xl font-bold text-gray-400 hover:text-[#10B981] transition-colors cursor-pointer">TechCorp</div>
            <div className="text-2xl font-bold text-gray-400 hover:text-[#0EA5E9] transition-colors cursor-pointer">BankGroup</div>
            <div className="text-2xl font-bold text-gray-400 hover:text-[#10B981] transition-colors cursor-pointer">StartHub</div>
            <div className="text-2xl font-bold text-gray-400 hover:text-[#0EA5E9] transition-colors cursor-pointer">ConsultPro</div>
            <div className="text-2xl font-bold text-gray-400 hover:text-[#10B981] transition-colors cursor-pointer">InnovateLab</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
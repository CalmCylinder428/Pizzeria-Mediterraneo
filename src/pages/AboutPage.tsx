import ScrollReveal from '../components/common/ScrollReveal';
import { ChefHat, Flame, Heart, Leaf } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-cream pt-24 sm:pt-28 pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center mb-12">
            <span className="text-5xl mb-4 block">🍕</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-brown-dark mb-4">
              Nuestra Historia
            </h1>
            <p className="text-brown-dark/60 text-lg max-w-2xl mx-auto leading-relaxed">
              Pizzería Mediterráneo nace de la pasión por la cocina italiana auténtica y el deseo de compartir
              sabores que transportan al corazón del Mediterráneo.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal>
          <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-beige/30 mb-12">
            <div className="prose prose-brown max-w-none">
              <p className="text-brown-dark/70 leading-relaxed text-lg">
                Cada pizza que sale de nuestro horno es el resultado de años de dedicación,
                ingredientes cuidadosamente seleccionados y recetas que respetan la tradición italiana.
                Creemos que la buena comida tiene el poder de reunir a las personas y crear momentos
                especiales.
              </p>
              <p className="text-brown-dark/70 leading-relaxed text-lg mt-4">
                En Pizzería Mediterráneo no hacemos simplemente pizzas: creamos experiencias gastronómicas.
                Desde la masa, preparada artesanalmente cada día, hasta los ingredientes frescos que coronan
                cada creación, cada detalle está pensado para ofrecer lo mejor a nuestros clientes.
              </p>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
          {[
            { icon: ChefHat, title: 'Tradición Artesanal', desc: 'Cada masa es preparada a mano siguiendo recetas italianas transmitidas por generaciones.' },
            { icon: Flame, title: 'Cocción Perfecta', desc: 'Nuestro horno alcanza la temperatura ideal para lograr la textura y el sabor auténtico.' },
            { icon: Leaf, title: 'Ingredientes Frescos', desc: 'Seleccionamos los mejores ingredientes, priorizando la frescura y la calidad en cada producto.' },
            { icon: Heart, title: 'Hecho con Amor', desc: 'Ponemos dedicación en cada pizza porque creemos que la pasión se siente en cada bocado.' },
          ].map((item, i) => (
            <ScrollReveal key={item.title} delay={i * 0.1}>
              <div className="bg-white rounded-xl p-6 shadow-sm border border-beige/30">
                <div className="w-12 h-12 bg-terracotta/10 rounded-xl flex items-center justify-center mb-4">
                  <item.icon size={24} className="text-terracotta" />
                </div>
                <h3 className="font-serif text-lg font-semibold text-brown-dark mb-2">{item.title}</h3>
                <p className="text-brown-dark/60 text-sm leading-relaxed">{item.desc}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </div>
  );
}

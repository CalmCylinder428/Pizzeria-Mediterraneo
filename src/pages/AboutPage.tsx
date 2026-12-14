import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import KitchenMark from '../components/common/KitchenMark';
import ScrollReveal from '../components/common/ScrollReveal';
import pizzaPhoto from '../assets/pizzeria-hero.webp';

const kitchen = [
  { subject: 'recipe', title: 'Masa hecha a mano', description: 'Preparamos cada masa siguiendo recetas de la tradición italiana.' },
  { subject: 'basil', title: 'Ingredientes frescos', description: 'Elegimos los ingredientes por su frescura y por cómo se combinan en cada pizza.' },
  { subject: 'oven', title: 'Cocción en horno', description: 'Buscamos un borde crujiente y una masa suave por dentro.' },
] as const;

export default function AboutPage() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="min-h-screen bg-white-warm pt-16 sm:pt-20">
      <section className="grid bg-cream lg:grid-cols-2">
        <div className="flex items-center px-5 py-14 sm:px-12 lg:py-24 xl:px-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="max-w-xl"
          >
            <h1 className="mb-6 font-serif text-4xl leading-tight font-bold sm:text-6xl">Nuestra historia</h1>
            <p className="max-w-lg text-lg leading-relaxed text-brown-cafe">
              Pizzería Mediterráneo nace de la pasión por la cocina italiana y de las ganas de compartirla alrededor de una mesa.
            </p>
          </motion.div>
        </div>
        <motion.div
          initial={reduceMotion ? false : { clipPath: 'inset(0 0 0 14%)' }}
          animate={{ clipPath: 'inset(0 0 0 0%)' }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative min-h-64 overflow-hidden sm:min-h-80"
        >
          <img src={pizzaPhoto} alt="Pizza artesanal recién horneada" className="absolute inset-0 size-full object-cover" />
        </motion.div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-12 sm:py-20">
        <ScrollReveal className="mb-10 max-w-2xl">
          <h2 className="mb-4 font-serif text-3xl font-bold sm:text-4xl">Así hacemos nuestras pizzas</h2>
          <p className="leading-relaxed text-brown-cafe">Desde que preparamos la masa hasta que la pizza sale del horno, cuidamos los detalles que se notan al probarla.</p>
        </ScrollReveal>
        <div className="grid gap-4 md:grid-cols-3">
          {kitchen.map((item, index) => (
            <ScrollReveal key={item.subject} delay={reduceMotion ? 0 : index * 0.1} className="h-full">
              <article className="group h-full rounded-sm bg-cream p-6 transition-colors hover:bg-beige/65">
                <div className="mb-4 text-brown-cafe transition-transform duration-300 motion-safe:group-hover:-translate-y-1">
                  <KitchenMark subject={item.subject} />
                </div>
                <h3 className="mb-2 font-serif text-xl font-semibold">{item.title}</h3>
                <p className="leading-relaxed text-brown-cafe">{item.description}</p>
              </article>
            </ScrollReveal>
          ))}
        </div>
        <Link to="/menu" className="mt-10 inline-block rounded-full bg-brown-cafe px-6 py-3 font-medium text-white transition-colors hover:bg-brown-dark">
          Explorar el menú
        </Link>
      </section>
    </div>
  );
}

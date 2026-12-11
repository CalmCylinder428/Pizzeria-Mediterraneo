import margherita from '../assets/pizzas/margherita.jpg';
import pepperoni from '../assets/pizzas/pepperoni.jpg';
import napolitana from '../assets/pizzas/napolitana.jpg';
import quattroFormaggi from '../assets/pizzas/quattro-formaggi.jpg';
import mediterranea from '../assets/pizzas/mediterranea.jpg';
import prosciuttoRucula from '../assets/pizzas/prosciutto-rucula.jpg';
import trufaNegra from '../assets/pizzas/trufa-negra.jpg';

const pizzaImages: Record<string, string> = {
  'margherita': margherita,
  'pepperoni': pepperoni,
  'napolitana': napolitana,
  'quattro-formaggi': quattroFormaggi,
  'mediterranea': mediterranea,
  'prosciutto-rucula': prosciuttoRucula,
  'trufa-negra': trufaNegra,
};

export function getPizzaImage(slug: string): string | undefined {
  return pizzaImages[slug];
}

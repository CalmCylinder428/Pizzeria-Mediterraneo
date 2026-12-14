import margherita from '../assets/pizzas/margherita.avif';
import pepperoni from '../assets/pizzas/pepperoni.avif';
import napolitana from '../assets/pizzas/napolitana.avif';
import quattroFormaggi from '../assets/pizzas/quattro-formaggi.avif';
import mediterranea from '../assets/pizzas/mediterranea.avif';
import prosciuttoRucula from '../assets/pizzas/prosciutto-rucula.avif';
import trufaNegra from '../assets/pizzas/trufa-negra.avif';
import margheritaGallery from '../assets/pizzas/margherita-gallery.avif';
import pepperoniGallery from '../assets/pizzas/pepperoni-gallery.avif';
import quattroFormaggiGallery from '../assets/pizzas/quattro-formaggi-gallery.avif';
import prosciuttoRuculaGallery from '../assets/pizzas/prosciutto-rucula-gallery.avif';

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

export const galleryPizzaImages = {
  margherita: margheritaGallery,
  pepperoni: pepperoniGallery,
  'quattro-formaggi': quattroFormaggiGallery,
  'prosciutto-rucula': prosciuttoRuculaGallery,
};

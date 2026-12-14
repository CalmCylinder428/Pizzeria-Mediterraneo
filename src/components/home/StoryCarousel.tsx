import { useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { galleryPizzaImages, getPizzaImage } from '../../lib/pizzaImages';

const columns = [
  [
    { src: galleryPizzaImages.margherita, alt: 'Pizza Margherita con albahaca fresca' },
    { src: getPizzaImage('mediterranea'), alt: 'Pizza Mediterránea con pimientos y aceitunas' },
    { src: galleryPizzaImages['prosciutto-rucula'], alt: 'Pizza de prosciutto y rúcula' },
  ],
  [
    { src: galleryPizzaImages.pepperoni, alt: 'Pizza de pepperoni' },
    { src: galleryPizzaImages['quattro-formaggi'], alt: 'Pizza de cuatro quesos' },
    { src: getPizzaImage('trufa-negra'), alt: 'Pizza de trufa negra y hongos' },
  ],
];

export default function StoryCarousel() {
  const [paused, setPaused] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <div className="story-carousel relative min-w-0 overflow-hidden bg-brown-dark" data-paused={paused}>
      <div className="grid grid-cols-2 gap-3 px-3 sm:gap-4 sm:px-4" role="group" aria-label="Fotos de nuestras pizzas">
        {columns.map((photos, column) => (
          <div className="story-carousel-track" key={column}>
            {[0, 1].map(copy => (
              <div className="story-carousel-segment" key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {photos.map(({ src, alt }) => (
                  <img key={alt} src={src} alt={copy === 0 ? alt : ''} width={720} height={720}
                    decoding="async" className="story-carousel-photo w-full rounded-xl object-cover" />
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
      {!reduceMotion && (
        <button type="button" className="absolute top-3 right-3 z-10 grid size-10 cursor-pointer place-items-center rounded-full border border-cream/50 bg-brown-dark text-cream transition-colors hover:bg-cream hover:text-brown-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream"
          aria-label={paused ? 'Reanudar carrusel de fotos' : 'Pausar carrusel de fotos'}
          onClick={() => setPaused(previous => !previous)}
        >
          {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
        </button>
      )}
    </div>
  );
}

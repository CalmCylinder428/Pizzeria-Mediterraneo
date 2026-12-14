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
  return (
    <div className="story-carousel relative min-w-0 overflow-hidden bg-brown-dark">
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
    </div>
  );
}

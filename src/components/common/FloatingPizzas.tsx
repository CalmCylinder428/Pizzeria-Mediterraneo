const pizzas = [
  { id: 1, size: 20, duration: 18, delay: 0, startX: -5, startY: 8, endX: 105, endY: 85 },
  { id: 2, size: 16, duration: 22, delay: 3, startX: 105, startY: 15, endX: -5, endY: 70 },
  { id: 3, size: 24, duration: 25, delay: 7, startX: 10, startY: 105, endX: 90, endY: -5 },
  { id: 4, size: 14, duration: 20, delay: 11, startX: 95, startY: 105, endX: 5, endY: -5 },
  { id: 5, size: 18, duration: 28, delay: 5, startX: -5, startY: 50, endX: 105, endY: 20 },
  { id: 6, size: 22, duration: 24, delay: 14, startX: 50, startY: -5, endX: 40, endY: 105 },
  { id: 7, size: 15, duration: 19, delay: 9, startX: 105, startY: 60, endX: -5, endY: 30 },
  { id: 8, size: 20, duration: 26, delay: 17, startX: -5, startY: 90, endX: 105, endY: 10 },
];

export default function FloatingPizzas() {
  return (
    <div aria-hidden="true" className="floating-pizzas">
      {pizzas.map(({ id, size, duration, delay, startX, startY, endX, endY }) => (
        <span
          key={id}
          className="floating-pizza"
          style={{
            '--start-x': startX + 'vw',
            '--start-y': startY + 'vh',
            '--end-x': endX + 'vw',
            '--end-y': endY + 'vh',
            '--size': size + 'px',
            '--duration': duration + 's',
            '--delay': delay + 's',
          } as React.CSSProperties}
        >
          🍕
        </span>
      ))}
    </div>
  );
}

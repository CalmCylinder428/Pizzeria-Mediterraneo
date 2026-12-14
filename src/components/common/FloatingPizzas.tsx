const pizzas = [
  // Borde izquierdo: bajan por el lado izquierdo
  { id: 1, size: 30, duration: 16, delay: 0, startX: 2, startY: -5, endX: 3, endY: 105 },
  { id: 2, size: 24, duration: 20, delay: 8, startX: 5, startY: 105, endX: 4, endY: -5 },
  // Borde derecho: suben por el lado derecho
  { id: 3, size: 28, duration: 18, delay: 3, startX: 95, startY: 105, endX: 96, endY: -5 },
  { id: 4, size: 26, duration: 22, delay: 12, startX: 93, startY: -5, endX: 94, endY: 105 },
  // Borde superior: cruzan por arriba
  { id: 5, size: 22, duration: 14, delay: 5, startX: -5, startY: 3, endX: 105, endY: 5 },
  { id: 6, size: 32, duration: 19, delay: 15, startX: 105, startY: 6, endX: -5, endY: 4 },
  // Borde inferior: cruzan por abajo
  { id: 7, size: 26, duration: 17, delay: 7, startX: -5, startY: 92, endX: 105, endY: 94 },
  { id: 8, size: 28, duration: 21, delay: 11, startX: 105, startY: 95, endX: -5, endY: 93 },
  // Esquinas: diagonales cortas por las esquinas
  { id: 9, size: 20, duration: 15, delay: 4, startX: -3, startY: -3, endX: 12, endY: 12 },
  { id: 10, size: 22, duration: 16, delay: 10, startX: 103, startY: -3, endX: 88, endY: 12 },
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

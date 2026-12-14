type Subject = 'oven' | 'basil' | 'recipe';

const drawings: Record<Subject, React.ReactNode> = {
  oven: <>
    <path d="M6 37h36M10 37V25a14 14 0 0 1 28 0v12M17 37v-9a7 7 0 0 1 14 0v9M24 11v7M13 18l5 4m17-4-5 4" />
    <path d="M21 33c-1-2 1-3 3-5 0 2 3 3 3 5a3 3 0 0 1-6 0Z" />
  </>,
  basil: <>
    <path d="M13 38c5-8 11-15 20-22M23 28C20 16 27 10 40 9c-1 13-6 20-17 19Zm-5 3C9 30 8 22 9 16c8 1 14 6 9 15Z" />
    <path d="m12 22 6 7m10-7 6-3M30 17l1 4" />
  </>,
  recipe: <>
    <path d="M24 14c-5-4-11-5-17-3v23c6-2 12-1 17 3 5-4 11-5 17-3V11c-6-2-12-1-17 3Zm0 0v23M12 18c3 0 5 0 8 2m-8 4c3 0 5 0 8 2m8-5 4 4 5-7" />
  </>,
};

export default function KitchenMark({ subject }: { subject: Subject }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" className="size-12 shrink-0">
      {drawings[subject]}
    </svg>
  );
}

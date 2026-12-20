interface FooterProps {
  onGoHome: () => void;
  onNavigateSection: (hash: string) => void;
}

export function Footer({ onGoHome, onNavigateSection }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-white/10 py-10 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onGoHome();
            }}
            className="font-display text-base font-bold tracking-tight text-white"
          >
            AetherLabs
          </a>
          <p className="text-xs text-slate-400 mt-1">
            Інтерактивні 3D-рішення реального часу та просторова інженерія.
          </p>
        </div>

        <nav aria-label="Нижня навігація" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a
            href="#capabilities"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('#capabilities');
            }}
            className="hover:text-white transition-colors"
          >
            Можливості
          </a>
          <a
            href="#interactive-lab"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('#interactive-lab');
            }}
            className="hover:text-white transition-colors"
          >
            3D-лабораторія
          </a>
          <a
            href="#case-studies"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('#case-studies');
            }}
            className="hover:text-white transition-colors"
          >
            Кейси
          </a>
          <a
            href="#request-demo"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('#request-demo');
            }}
            className="hover:text-white transition-colors"
          >
            Замовити демо
          </a>
          <a href="#/404" className="hover:text-indigo-300 transition-colors">
            Сторінка 404
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          &copy; 2026 AetherLabs. Усі права захищено.
        </p>
      </div>
    </footer>
  );
}

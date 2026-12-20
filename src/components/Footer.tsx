export function Footer() {
  return (
    <footer className="relative border-t border-white/10 py-10 px-4 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <a
            href="#top"
            className="font-display text-base font-bold tracking-tight text-white"
          >
            AetherLabs
          </a>
          <p className="text-xs text-slate-400 mt-1">
            Real-time 3D web experiences and spatial engineering.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a href="#capabilities" className="hover:text-white transition-colors">
            Capabilities
          </a>
          <a href="#interactive-lab" className="hover:text-white transition-colors">
            Interactive Lab
          </a>
          <a href="#case-studies" className="hover:text-white transition-colors">
            Case Studies
          </a>
          <a href="#request-demo" className="hover:text-white transition-colors">
            Book a Demo
          </a>
        </nav>

        <p className="text-xs text-slate-500">
          &copy; 2026 AetherLabs. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

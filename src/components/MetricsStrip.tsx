import { KEY_METRICS, PARTNER_BRANDS } from '../data/content';

export function MetricsStrip() {
  return (
    <section
      id="metrics"
      aria-label="Platform metrics and partners"
      className="relative py-12 sm:py-16 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="spatial-glass rounded-3xl p-6 sm:p-8 lg:p-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {KEY_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className={
                  idx > 0
                    ? 'lg:border-l lg:border-white/10 lg:pl-6'
                    : ''
                }
              >
                <div className="font-mono text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums mb-1.5">
                  {metric.value}
                </div>
                <div className="font-display text-sm font-semibold text-slate-200 mb-1">
                  {metric.label}
                </div>
                <p className="text-xs leading-relaxed text-slate-400">
                  {metric.context}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <span className="text-xs font-medium text-slate-400 whitespace-nowrap shrink-0">
              Trusted by product and engineering teams at
            </span>
            <ul className="flex flex-wrap items-center gap-x-8 gap-y-2.5 text-sm font-display font-semibold tracking-tight text-slate-300/80">
              {PARTNER_BRANDS.map((brand) => (
                <li key={brand} className="whitespace-nowrap">
                  {brand}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

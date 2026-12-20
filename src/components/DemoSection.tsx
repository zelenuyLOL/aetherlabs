import { CheckCircle2, Trash2 } from 'lucide-react';
import { type FormEvent, useEffect, useState } from 'react';
import {
  type DemoFormData,
  type DemoFormErrors,
  type DemoSubmission,
  PROJECT_SCOPES,
  STORAGE_KEY_SUBMISSIONS,
  createSubmissionRecord,
  hasValidationErrors,
  parseStoredSubmissions,
  validateDemoForm,
} from '../utils/validation';

const EMPTY_FORM: DemoFormData = {
  fullName: '',
  email: '',
  company: '',
  scope: '',
  goals: '',
};

export function DemoSection() {
  const [form, setForm] = useState<DemoFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<DemoFormErrors>({});
  const [submissions, setSubmissions] = useState<DemoSubmission[]>(() => {
    try {
      return parseStoredSubmissions(window.localStorage.getItem(STORAGE_KEY_SUBMISSIONS));
    } catch {
      return [];
    }
  });
  const [lastSubmitted, setLastSubmitted] = useState<DemoSubmission | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SUBMISSIONS, JSON.stringify(submissions));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [submissions]);

  const handleChange = <K extends keyof DemoFormData>(field: K, value: DemoFormData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validateDemoForm(form);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      setLastSubmitted(null);
      return;
    }

    const record = createSubmissionRecord(form);
    setSubmissions((prev) => [record, ...prev]);
    setLastSubmitted(record);
    setForm(EMPTY_FORM);
    setErrors({});
  };

  const handleRemoveSubmission = (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
    if (lastSubmitted?.id === id) setLastSubmitted(null);
  };

  return (
    <section
      id="request-demo"
      className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left intro copy */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-indigo-300 mb-3">
              Замовити демо
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white leading-[1.14] mb-4">
              Сплануйте наступний інтерактивний запуск із нашою командою
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300 mb-8">
              Поділіться датою релізу та коротким описом 3D-задачі. Ми підготуємо
              персональну демонстрацію браузерного прототипу протягом двох робочих днів.
            </p>

            <dl className="space-y-4 pt-6 border-t border-white/10 text-sm">
              <div>
                <dt className="font-semibold text-white">Пряма розмова з інженерами</dt>
                <dd className="text-slate-400 mt-0.5">
                  Спілкуйтеся безпосередньо з розробниками та шейдер-архітекторами сцени.
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-white">План оптимізації швидкодії</dt>
                <dd className="text-slate-400 mt-0.5">
                  Розрахуємо бюджет кадрів для десктопних GPU і мобільних екранів.
                </dd>
              </div>
            </dl>

            {/* Saved requests list persisted in localStorage */}
            {submissions.length > 0 && (
              <div className="mt-8 spatial-glass rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold text-slate-200">
                    Збережені запити ({submissions.length})
                  </h3>
                </div>
                <ul className="space-y-3" data-testid="saved-requests-list">
                  {submissions.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 pt-3 first:pt-0 first:border-t-0 border-t border-white/10"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">
                          {item.company} · {item.fullName}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {item.scope} · {item.email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveSubmission(item.id)}
                        aria-label={`Видалити запит для ${item.company}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right validated glass form */}
          <div className="lg:col-span-7 spatial-glass-strong rounded-3xl p-6 sm:p-8 lg:p-10">
            {lastSubmitted && (
              <div
                role="status"
                aria-live="polite"
                className="mb-6 rounded-2xl bg-indigo-500/15 border border-indigo-400/35 p-4 flex items-start gap-3"
              >
                <CheckCircle2 className="h-5 w-5 text-indigo-300 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    Запит на демо отримано для {lastSubmitted.company}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    Ми зафіксували контакт {lastSubmitted.email} і зберегли заявку локально у браузері.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="demo-fullName" className="block text-xs font-medium text-slate-300 mb-2">
                    Ім’я та прізвище
                  </label>
                  <input
                    id="demo-fullName"
                    type="text"
                    value={form.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    placeholder="Олена Коваленко"
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'demo-fullName-err' : undefined}
                    className={`w-full rounded-xl bg-white/[0.04] border px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/70 transition-colors ${
                      errors.fullName ? 'border-rose-400/80' : 'border-white/12'
                    }`}
                  />
                  {errors.fullName && (
                    <p id="demo-fullName-err" className="mt-1.5 text-xs text-rose-300">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="demo-email" className="block text-xs font-medium text-slate-300 mb-2">
                    Робочий email
                  </label>
                  <input
                    id="demo-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="elena@helioslabs.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'demo-email-err' : undefined}
                    className={`w-full rounded-xl bg-white/[0.04] border px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/70 transition-colors ${
                      errors.email ? 'border-rose-400/80' : 'border-white/12'
                    }`}
                  />
                  {errors.email && (
                    <p id="demo-email-err" className="mt-1.5 text-xs text-rose-300">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="demo-company" className="block text-xs font-medium text-slate-300 mb-2">
                    Компанія або студія
                  </label>
                  <input
                    id="demo-company"
                    type="text"
                    value={form.company}
                    onChange={(e) => handleChange('company', e.target.value)}
                    placeholder="Helios Labs"
                    aria-invalid={Boolean(errors.company)}
                    aria-describedby={errors.company ? 'demo-company-err' : undefined}
                    className={`w-full rounded-xl bg-white/[0.04] border px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/70 transition-colors ${
                      errors.company ? 'border-rose-400/80' : 'border-white/12'
                    }`}
                  />
                  {errors.company && (
                    <p id="demo-company-err" className="mt-1.5 text-xs text-rose-300">
                      {errors.company}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="demo-scope" className="block text-xs font-medium text-slate-300 mb-2">
                    Формат проєкту
                  </label>
                  <select
                    id="demo-scope"
                    value={form.scope}
                    onChange={(e) => handleChange('scope', e.target.value)}
                    aria-invalid={Boolean(errors.scope)}
                    aria-describedby={errors.scope ? 'demo-scope-err' : undefined}
                    className={`w-full rounded-xl bg-[#0e101c] border px-4 py-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/70 transition-colors ${
                      errors.scope ? 'border-rose-400/80' : 'border-white/12'
                    }`}
                  >
                    <option value="">Оберіть формат</option>
                    {PROJECT_SCOPES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                  {errors.scope && (
                    <p id="demo-scope-err" className="mt-1.5 text-xs text-rose-300">
                      {errors.scope}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label htmlFor="demo-goals" className="block text-xs font-medium text-slate-300">
                    Цілі проєкту (необов’язково)
                  </label>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {form.goals.length}/600
                  </span>
                </div>
                <textarea
                  id="demo-goals"
                  rows={4}
                  value={form.goals}
                  onChange={(e) => handleChange('goals', e.target.value)}
                  placeholder="Розкажіть про терміни запуску, особливості геометрії або бізнес-цілі."
                  aria-invalid={Boolean(errors.goals)}
                  aria-describedby={errors.goals ? 'demo-goals-err' : undefined}
                  className={`w-full rounded-xl bg-white/[0.04] border px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/70 transition-colors resize-none ${
                    errors.goals ? 'border-rose-400/80' : 'border-white/12'
                  }`}
                />
                {errors.goals && (
                  <p id="demo-goals-err" className="mt-1.5 text-xs text-rose-300">
                    {errors.goals}
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2">
                <p className="text-xs text-slate-400">
                  Жодного спаму. Відповімо протягом 2 робочих днів.
                </p>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-7 py-3 text-sm font-semibold text-white shadow-[0_10px_28px_rgba(99,102,241,0.35)] hover:bg-indigo-400 active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
                >
                  Надіслати запит на демо
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

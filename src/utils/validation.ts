export interface DemoFormData {
  fullName: string;
  email: string;
  company: string;
  scope: string;
  goals: string;
}

export interface DemoSubmission extends DemoFormData {
  id: string;
  submittedAt: string;
}

export type DemoFormErrors = Partial<Record<keyof DemoFormData, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PROJECT_SCOPES = [
  'Інтерактивний запуск продукту',
  '3D-конфігуратор або вітрина',
  'Дизайн-система та рушій WebGL',
  'Консультація зі spatial-архітектури',
] as const;

export const STORAGE_KEY_SUBMISSIONS = 'aetherlabs_demo_requests_v1';

export function validateDemoForm(data: DemoFormData): DemoFormErrors {
  const errors: DemoFormErrors = {};

  if (!data.fullName.trim() || data.fullName.trim().length < 2) {
    errors.fullName = 'Будь ласка, вкажіть ваше ім’я та прізвище.';
  }

  const email = data.email.trim();
  if (!email) {
    errors.email = 'Будь ласка, вкажіть робочий email.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Будь ласка, введіть коректну email-адресу.';
  }

  if (!data.company.trim()) {
    errors.company = 'Будь ласка, вкажіть назву компанії або студії.';
  }

  if (!data.scope.trim()) {
    errors.scope = 'Будь ласка, оберіть формат проєкту.';
  }

  if (data.goals.trim().length > 600) {
    errors.goals = 'Будь ласка, скоротіть опис проєкту до 600 символів.';
  }

  return errors;
}

export function hasValidationErrors(errors: DemoFormErrors): boolean {
  return Object.keys(errors).length > 0;
}

export function parseStoredSubmissions(raw: string | null): DemoSubmission[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is DemoSubmission => {
      if (!item || typeof item !== 'object') return false;
      const record = item as Record<string, unknown>;
      return (
        typeof record.id === 'string' &&
        typeof record.fullName === 'string' &&
        typeof record.email === 'string' &&
        typeof record.company === 'string' &&
        typeof record.scope === 'string' &&
        typeof record.submittedAt === 'string'
      );
    });
  } catch {
    return [];
  }
}

export function createSubmissionRecord(
  data: DemoFormData,
  now: Date = new Date(),
): DemoSubmission {
  const safeId = `req_${now.getTime().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  return {
    id: safeId,
    fullName: data.fullName.trim(),
    email: data.email.trim(),
    company: data.company.trim(),
    scope: data.scope.trim(),
    goals: data.goals.trim(),
    submittedAt: now.toISOString(),
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createSubmissionRecord,
  hasValidationErrors,
  parseStoredSubmissions,
  validateDemoForm,
} from './validation';

test('validateDemoForm flags missing required fields and malformed emails', () => {
  const emptyErrors = validateDemoForm({
    fullName: '',
    email: '',
    company: '',
    scope: '',
    goals: '',
  });
  assert.equal(hasValidationErrors(emptyErrors), true);
  assert.ok(emptyErrors.fullName);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.company);
  assert.ok(emptyErrors.scope);

  const badEmail = validateDemoForm({
    fullName: 'Олена Коваленко',
    email: 'not-an-email',
    company: 'Helios Labs',
    scope: 'Інтерактивний запуск продукту',
    goals: 'Запуск сайту',
  });
  assert.equal(badEmail.email, 'Будь ласка, введіть коректну email-адресу.');
});

test('validateDemoForm accepts valid submissions and enforces max goals length', () => {
  const valid = validateDemoForm({
    fullName: 'Максим Чен',
    email: 'marcus@ververobotics.com',
    company: 'Verve Robotics',
    scope: '3D-конфігуратор або вітрина',
    goals: 'Потрібен інтерактивний переглядач у браузері для запуску пристрою.',
  });
  assert.equal(hasValidationErrors(valid), false);

  const tooLong = validateDemoForm({
    fullName: 'Максим Чен',
    email: 'marcus@ververobotics.com',
    company: 'Verve Robotics',
    scope: '3D-конфігуратор або вітрина',
    goals: 'x'.repeat(601),
  });
  assert.ok(tooLong.goals);
});

test('createSubmissionRecord trims fields and stamps ISO date', () => {
  const fixedDate = new Date('2026-12-20T12:00:00.000Z');
  const record = createSubmissionRecord(
    {
      fullName: '  Надія Ліндквіст  ',
      email: ' nadia@forma.io ',
      company: ' Forma Systems ',
      scope: 'Інтерактивний запуск продукту',
      goals: ' Просторова вітрина ',
    },
    fixedDate,
  );

  assert.equal(record.fullName, 'Надія Ліндквіст');
  assert.equal(record.email, 'nadia@forma.io');
  assert.equal(record.company, 'Forma Systems');
  assert.equal(record.goals, 'Просторова вітрина');
  assert.equal(record.submittedAt, '2026-12-20T12:00:00.000Z');
  assert.ok(record.id.startsWith('req_'));
});

test('parseStoredSubmissions rejects corrupt JSON and filters invalid entries', () => {
  assert.deepEqual(parseStoredSubmissions(null), []);
  assert.deepEqual(parseStoredSubmissions('{bad json'), []);
  const validEntry = {
    id: 'req_1',
    fullName: 'Олена Коваленко',
    email: 'elena@helios.io',
    company: 'Helios',
    scope: 'Інтерактивний запуск продукту',
    goals: '',
    submittedAt: '2026-12-20T12:00:00.000Z',
  };
  const parsed = parseStoredSubmissions(JSON.stringify([validEntry, { broken: true }]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].email, 'elena@helios.io');
});

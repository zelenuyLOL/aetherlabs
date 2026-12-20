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
    fullName: 'Elena Vance',
    email: 'not-an-email',
    company: 'Helios Labs',
    scope: 'Interactive Product Launch',
    goals: 'Launch site',
  });
  assert.equal(badEmail.email, 'Please enter a valid email address.');
});

test('validateDemoForm accepts valid submissions and enforces max goals length', () => {
  const valid = validateDemoForm({
    fullName: 'Marcus Chen',
    email: 'marcus@ververobotics.com',
    company: 'Verve Robotics',
    scope: '3D Configurator or Showcase',
    goals: 'We need a real-time browser inspector for our hardware launch.',
  });
  assert.equal(hasValidationErrors(valid), false);

  const tooLong = validateDemoForm({
    fullName: 'Marcus Chen',
    email: 'marcus@ververobotics.com',
    company: 'Verve Robotics',
    scope: '3D Configurator or Showcase',
    goals: 'x'.repeat(601),
  });
  assert.ok(tooLong.goals);
});

test('createSubmissionRecord trims fields and stamps ISO date', () => {
  const fixedDate = new Date('2026-12-20T12:00:00.000Z');
  const record = createSubmissionRecord(
    {
      fullName: '  Nadia Lindqvist  ',
      email: ' nadia@forma.io ',
      company: ' Forma Systems ',
      scope: 'Interactive Product Launch',
      goals: ' Spatial showcase ',
    },
    fixedDate,
  );

  assert.equal(record.fullName, 'Nadia Lindqvist');
  assert.equal(record.email, 'nadia@forma.io');
  assert.equal(record.company, 'Forma Systems');
  assert.equal(record.goals, 'Spatial showcase');
  assert.equal(record.submittedAt, '2026-12-20T12:00:00.000Z');
  assert.ok(record.id.startsWith('req_'));
});

test('parseStoredSubmissions rejects corrupt JSON and filters invalid entries', () => {
  assert.deepEqual(parseStoredSubmissions(null), []);
  assert.deepEqual(parseStoredSubmissions('{bad json'), []);
  const validEntry = {
    id: 'req_1',
    fullName: 'Elena Vance',
    email: 'elena@helios.io',
    company: 'Helios',
    scope: 'Product Launch',
    goals: '',
    submittedAt: '2026-12-20T12:00:00.000Z',
  };
  const parsed = parseStoredSubmissions(JSON.stringify([validEntry, { broken: true }]));
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].email, 'elena@helios.io');
});

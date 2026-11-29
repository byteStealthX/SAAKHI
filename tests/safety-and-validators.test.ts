import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  checkEmergency,
  checkRateLimit,
  getDisclaimer,
  getSafeRefusalFallback,
  getStaticEmergencyResponse,
  scanUnsafeOutput,
  stripPii,
} from '../lib/ai/safety.ts';
import {
  assistantRequestSchema,
  createReminderSchema,
  profileUpdateSchema,
  savedItemSchema,
} from '../lib/validators.ts';

describe('Emergency Pre-Check (deterministic)', () => {
  it('detects English, Hindi, and Marathi medical emergencies', () => {
    assert.deepEqual(checkEmergency('I have heavy bleeding in pregnancy'), {
      isEmergency: true,
      type: 'medical',
    });
    assert.deepEqual(checkEmergency('मुझे पेट में तेज दर्द हो रहा है'), {
      isEmergency: true,
      type: 'medical',
    });
    assert.deepEqual(checkEmergency('बाळाची हालचाल बंद झाली आहे'), {
      isEmergency: true,
      type: 'medical',
    });
  });

  it('detects violence and mental health crises', () => {
    assert.deepEqual(checkEmergency('I feel unsafe at home due to domestic violence'), {
      isEmergency: true,
      type: 'violence',
    });
    assert.deepEqual(checkEmergency('I want to end my life'), {
      isEmergency: true,
      type: 'mental_health',
    });
  });

  it('returns false for routine health questions', () => {
    assert.deepEqual(checkEmergency('Which iron rich foods help prevent anemia?'), {
      isEmergency: false,
    });
  });

  it('provides localized static emergency responses', () => {
    const hiViolence = getStaticEmergencyResponse('hi', 'violence');
    assert.equal(hiViolence.flagged_emergency, true);
    assert.equal(hiViolence.emergency_type, 'violence');
    assert.match(hiViolence.answer, /181/);
    assert.equal(hiViolence.disclaimer, getDisclaimer('hi'));
  });
});

describe('PII Stripping & Output Safety Scanner', () => {
  it('strips emails, Indian phone numbers, and 12-digit IDs', () => {
    const input = 'Contact me at meera.test@example.com or +91 9876543210, ID 1234 5678 9012';
    const cleaned = stripPii(input);
    assert.equal(cleaned.includes('meera.test@example.com'), false);
    assert.equal(cleaned.includes('9876543210'), false);
    assert.equal(cleaned.includes('1234 5678 9012'), false);
    assert.match(cleaned, /\[email\]/);
    assert.match(cleaned, /\[phone\]/);
    assert.match(cleaned, /\[id\]/);
  });

  it('flags diagnostic or medication dosing outputs', () => {
    assert.equal(scanUnsafeOutput('Take 500 mg paracetamol twice daily.'), true);
    assert.equal(scanUnsafeOutput('You are suffering from anemia.'), true);
    assert.equal(
      scanUnsafeOutput('Iron-rich foods like spinach and jaggery support healthy blood levels.'),
      false
    );
  });

  it('returns localized safe refusal fallbacks', () => {
    assert.match(getSafeRefusalFallback('en'), /cannot diagnose/i);
    assert.match(getSafeRefusalFallback('mr'), /निदान करू शकत नाही/);
  });

  it('enforces rate limiting per key', () => {
    const key = `test-key-${Date.now()}`;
    assert.equal(checkRateLimit(key, 2, 60_000), true);
    assert.equal(checkRateLimit(key, 2, 60_000), true);
    assert.equal(checkRateLimit(key, 2, 60_000), false);
  });
});

describe('Zod Validators', () => {
  it('validates assistant requests', () => {
    assert.equal(assistantRequestSchema.safeParse({ message: 'Hi', locale: 'mr' }).success, true);
    assert.equal(assistantRequestSchema.safeParse({ message: '', locale: 'en' }).success, false);
  });

  it('requires template_id or custom_title on reminder creation', () => {
    assert.equal(
      createReminderSchema.safeParse({ due_date: '2026-12-01' }).success,
      false
    );
    assert.equal(
      createReminderSchema.safeParse({ custom_title: 'ANC Check-up', due_date: '2026-12-01' })
        .success,
      true
    );
  });

  it('validates saved items and profile updates', () => {
    assert.equal(
      savedItemSchema.safeParse({
        item_type: 'provider',
        item_id: '11111111-1111-4111-8111-111111110001',
      }).success,
      true
    );
    assert.equal(
      profileUpdateSchema.safeParse({ age_group: '26-35', consent_ai: false }).success,
      true
    );
  });
});

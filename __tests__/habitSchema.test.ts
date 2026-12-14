/// <reference types="jest" />
import { habitFormSchema, loginSchema, registerSchema } from '../schemas/habitSchema';

describe('habitFormSchema validation', () => {
  it('accepts valid habit input', () => {
    const result = habitFormSchema.safeParse({
      title: 'Morning Run',
      description: 'Run 5km around the park',
      category: 'fitness',
      frequency: 'daily',
      targetPerDay: 1,
      color: '#F97316',
      reminderEnabled: true,
      reminderHour: 7,
      reminderMinute: 30,
    });
    expect(result.success).toBe(true);
  });

  it('rejects short habit titles', () => {
    const result = habitFormSchema.safeParse({
      title: 'A',
      description: '',
      category: 'health',
      frequency: 'daily',
      targetPerDay: 1,
      color: '#6366F1',
    });
    expect(result.success).toBe(false);
  });

  it('validates login and registration schemas', () => {
    expect(loginSchema.safeParse({ email: 'bad-email', password: '123' }).success).toBe(false);
    expect(
      registerSchema.safeParse({
        name: 'Alex',
        email: 'alex@habitly.app',
        password: 'password123',
      }).success
    ).toBe(true);
  });
});

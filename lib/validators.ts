import { z } from 'zod';

export const localeSchema = z.enum(['en', 'hi', 'mr']).default('en');

export const assistantRequestSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Please enter a message')
    .max(500, 'Message must be 500 characters or less'),
  locale: localeSchema,
  district: z.string().trim().max(80).optional().nullable(),
});

export const providerQuerySchema = z.object({
  district: z.string().trim().max(80).optional(),
  service: z.string().trim().max(60).optional(),
  type: z
    .enum(['clinic', 'hospital', 'ngo', 'helpline', 'asha', 'counselling'])
    .optional(),
  free: z.enum(['true', 'false']).optional(),
  q: z.string().trim().max(100).optional(),
});

export const createReminderSchema = z.object({
  template_id: z.string().uuid().optional().nullable(),
  custom_title: z.string().trim().min(1).max(120).optional().nullable(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format (YYYY-MM-DD)'),
  repeat_days: z.number().int().min(1).max(1825).optional().nullable(),
}).refine((data) => Boolean(data.template_id || data.custom_title), {
  message: 'Either a template or a custom title is required',
});

export const updateReminderSchema = z.object({
  status: z.enum(['pending', 'done', 'snoozed']).optional(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const savedItemSchema = z.object({
  item_type: z.enum(['provider', 'article', 'opportunity']),
  item_id: z.string().uuid(),
});

export const profileUpdateSchema = z.object({
  display_name: z.string().trim().max(80).optional().nullable(),
  preferred_lang: z.enum(['en', 'hi', 'mr']).optional(),
  age_group: z
    .enum(['18-25', '26-35', '36-45', '46-60', '60+'])
    .optional()
    .nullable(),
  district: z.string().trim().max(80).optional().nullable(),
  consent_ai: z.boolean().optional(),
});

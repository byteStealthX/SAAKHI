import { NextRequest, NextResponse } from 'next/server';
import { apiError } from '@/lib/api-response';
import { getProviders } from '@/lib/data';
import { providerQuerySchema } from '@/lib/validators';

export async function GET(request: NextRequest) {
  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = providerQuerySchema.safeParse(params);

  if (!parsed.success) {
    return apiError(
      'VALIDATION_ERROR',
      parsed.error.issues[0]?.message || 'Invalid query parameters',
      400
    );
  }

  const { district, service, type, free, q } = parsed.data;
  const providers = await getProviders({
    district,
    service,
    type,
    free: free === 'true',
    q,
  });

  return NextResponse.json({ providers });
}

import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase/server';
import { isStoreClickSource } from '@/lib/storeClicks';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface StoreClickBody {
  source?: unknown;
  eventId?: unknown;
}

export async function POST(request: NextRequest) {
  // sendBeacon은 Content-Type을 보장하지 않으므로 본문을 텍스트로 받아 직접 파싱한다.
  const text = await request.text().catch(() => '');
  let body: StoreClickBody | null = null;
  try {
    body = JSON.parse(text) as StoreClickBody;
  } catch {
    body = null;
  }

  if (!body || typeof body !== 'object' || !isStoreClickSource(body.source)) {
    return NextResponse.json({ error: 'INVALID_INPUT' }, { status: 400 });
  }

  // eventId는 선택값이다. 형식이 맞지 않으면 클릭 자체는 살리고 eventId만 버린다.
  const eventId =
    typeof body.eventId === 'string' && UUID_PATTERN.test(body.eventId) ? body.eventId : null;

  const supabase = getSupabaseServerClient();
  const { error } = await supabase
    .from('store_link_clicks')
    .insert({ source: body.source, event_id: eventId });

  if (error) {
    return NextResponse.json({ error: 'INTERNAL_ERROR' }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 });
}

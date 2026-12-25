/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { POST } from './route';

const insertMock = jest.fn();
const fromMock = jest.fn(() => ({ insert: insertMock }));

jest.mock('@/lib/supabase/server', () => ({
  getSupabaseServerClient: () => ({ from: fromMock }),
}));

function buildRequest(body: string) {
  return new NextRequest('http://localhost:3000/api/store-clicks', { method: 'POST', body });
}

const EVENT_ID = '3f2b8c1e-5d4a-4e6b-9c7d-1a2b3c4d5e6f';

beforeEach(() => {
  insertMock.mockReset();
  fromMock.mockClear();
  insertMock.mockResolvedValue({ error: null });
});

describe('POST /api/store-clicks', () => {
  it('화면 구분과 풍선 id를 store_link_clicks에 저장한다', async () => {
    const response = await POST(
      buildRequest(JSON.stringify({ source: 'reveal_banner', eventId: EVENT_ID })),
    );

    expect(response.status).toBe(204);
    expect(fromMock).toHaveBeenCalledWith('store_link_clicks');
    expect(insertMock).toHaveBeenCalledWith({ source: 'reveal_banner', event_id: EVENT_ID });
  });

  it('풍선 id가 없으면 null로 저장한다', async () => {
    const response = await POST(buildRequest(JSON.stringify({ source: 'update_notice' })));

    expect(response.status).toBe(204);
    expect(insertMock).toHaveBeenCalledWith({ source: 'update_notice', event_id: null });
  });

  it('풍선 id 형식이 틀리면 id만 버리고 클릭은 저장한다', async () => {
    const response = await POST(
      buildRequest(JSON.stringify({ source: 'manage_banner', eventId: 'not-a-uuid' })),
    );

    expect(response.status).toBe(204);
    expect(insertMock).toHaveBeenCalledWith({ source: 'manage_banner', event_id: null });
  });

  it.each([
    ['알 수 없는 화면 값', JSON.stringify({ source: 'somewhere' })],
    ['source 누락', JSON.stringify({})],
    ['JSON이 아닌 본문', 'hello'],
    ['빈 본문', ''],
  ])('%s이면 400을 돌려주고 저장하지 않는다', async (_label, body) => {
    const response = await POST(buildRequest(body));

    expect(response.status).toBe(400);
    expect(insertMock).not.toHaveBeenCalled();
  });

  it('DB 저장에 실패하면 500을 돌려준다', async () => {
    insertMock.mockResolvedValue({ error: { message: 'boom' } });

    const response = await POST(buildRequest(JSON.stringify({ source: 'update_notice' })));

    expect(response.status).toBe(500);
  });
});

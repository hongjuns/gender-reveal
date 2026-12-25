import { STORE_CLICKS_ENDPOINT, isStoreClickSource, trackStoreClick } from './storeClicks';

const originalSendBeacon = navigator.sendBeacon;
const originalFetch = global.fetch;

afterEach(() => {
  Object.defineProperty(navigator, 'sendBeacon', { value: originalSendBeacon, configurable: true });
  global.fetch = originalFetch;
});

// jsdom의 Blob에는 text()가 없어 FileReader로 읽는다.
function readBlob(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.readAsText(blob);
  });
}

function mockSendBeacon(result: boolean) {
  const sendBeacon = jest.fn().mockReturnValue(result);
  Object.defineProperty(navigator, 'sendBeacon', { value: sendBeacon, configurable: true });
  return sendBeacon;
}

describe('isStoreClickSource', () => {
  it('정해진 세 화면 값만 허용한다', () => {
    expect(isStoreClickSource('update_notice')).toBe(true);
    expect(isStoreClickSource('reveal_banner')).toBe(true);
    expect(isStoreClickSource('manage_banner')).toBe(true);
    expect(isStoreClickSource('other')).toBe(false);
    expect(isStoreClickSource(undefined)).toBe(false);
  });
});

describe('trackStoreClick', () => {
  it('sendBeacon으로 화면 구분과 풍선 id를 보낸다', async () => {
    const sendBeacon = mockSendBeacon(true);
    const fetchMock = jest.fn();
    global.fetch = fetchMock;

    trackStoreClick('reveal_banner', 'event-1');

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    const [url, blob] = sendBeacon.mock.calls[0] as [string, Blob];
    expect(url).toBe(STORE_CLICKS_ENDPOINT);
    expect(blob.type).toBe('application/json');
    expect(JSON.parse(await readBlob(blob))).toEqual({ source: 'reveal_banner', eventId: 'event-1' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sendBeacon이 거절되면 keepalive fetch로 대신 보낸다', () => {
    mockSendBeacon(false);
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;

    trackStoreClick('manage_banner');

    expect(fetchMock).toHaveBeenCalledWith(
      STORE_CLICKS_ENDPOINT,
      expect.objectContaining({
        method: 'POST',
        keepalive: true,
        body: JSON.stringify({ source: 'manage_banner' }),
      }),
    );
  });

  it('보내는 중 오류가 나도 예외를 던지지 않는다', () => {
    const sendBeacon = jest.fn(() => {
      throw new Error('blocked');
    });
    Object.defineProperty(navigator, 'sendBeacon', { value: sendBeacon, configurable: true });

    expect(() => trackStoreClick('update_notice')).not.toThrow();
  });
});

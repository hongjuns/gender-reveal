export const STORE_CLICK_SOURCES = ['update_notice', 'reveal_banner', 'manage_banner'] as const;

export type StoreClickSource = (typeof STORE_CLICK_SOURCES)[number];

export const STORE_CLICKS_ENDPOINT = '/api/store-clicks';

export function isStoreClickSource(value: unknown): value is StoreClickSource {
  return typeof value === 'string' && (STORE_CLICK_SOURCES as readonly string[]).includes(value);
}

// 스토어 링크를 누른 순간 기록을 보낸다. 새 탭이 열리며 페이지가 바뀌어도 요청이 끊기지 않도록
// sendBeacon을 우선 쓰고, 기록이 실패해도 스토어 이동은 절대 막지 않는다.
export function trackStoreClick(source: StoreClickSource, eventId?: string) {
  try {
    const body = JSON.stringify(eventId ? { source, eventId } : { source });

    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const sent = navigator.sendBeacon(
        STORE_CLICKS_ENDPOINT,
        new Blob([body], { type: 'application/json' }),
      );
      if (sent) return;
    }

    if (typeof fetch === 'function') {
      void fetch(STORE_CLICKS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => undefined);
    }
  } catch {
    // 기록 실패는 사용자 경험에 영향을 주지 않는다.
  }
}

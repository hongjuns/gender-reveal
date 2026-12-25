import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PRODUCT_PROMO_URL, ProductPromoBanner } from './ProductPromoBanner';
import { trackStoreClick } from '@/lib/storeClicks';

jest.mock('@/lib/storeClicks', () => ({
  ...jest.requireActual('@/lib/storeClicks'),
  trackStoreClick: jest.fn(),
}));

const trackStoreClickMock = trackStoreClick as jest.MockedFunction<typeof trackStoreClick>;

beforeEach(() => {
  trackStoreClickMock.mockReset();
});

describe('ProductPromoBanner', () => {
  it('태명이 들어간 문구를 보여주고 상품 페이지를 새 창으로 연다', () => {
    render(<ProductPromoBanner babyNickname="콩이" source="reveal_banner" />);

    const link = screen.getByRole('link', { name: /콩이만의 특별한 보조배터리 만들기/ });
    expect(link).toHaveAttribute('href', PRODUCT_PROMO_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('배너를 누르면 화면 구분과 풍선 id로 클릭을 기록한다', async () => {
    const user = userEvent.setup();
    render(<ProductPromoBanner babyNickname="콩이" source="reveal_banner" eventId="event-1" />);

    await user.click(screen.getByRole('link', { name: /콩이만의 특별한 보조배터리 만들기/ }));

    expect(trackStoreClickMock).toHaveBeenCalledTimes(1);
    expect(trackStoreClickMock).toHaveBeenCalledWith('reveal_banner', 'event-1');
  });

  it('관리 화면 배너는 풍선 id 없이 기록한다', async () => {
    const user = userEvent.setup();
    render(<ProductPromoBanner babyNickname="콩이" source="manage_banner" />);

    await user.click(screen.getByRole('link', { name: /콩이만의 특별한 보조배터리 만들기/ }));

    expect(trackStoreClickMock).toHaveBeenCalledWith('manage_banner', undefined);
  });

  it('X 버튼을 누르면 배너가 닫히고 클릭은 기록하지 않는다', async () => {
    const user = userEvent.setup();
    render(<ProductPromoBanner babyNickname="콩이" source="reveal_banner" />);

    await user.click(screen.getByRole('button', { name: '배너 닫기' }));

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(trackStoreClickMock).not.toHaveBeenCalled();
  });
});

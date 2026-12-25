import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UpdateNoticeModal } from './UpdateNoticeModal';
import { PRODUCT_PROMO_URL } from './ProductPromoBanner';
import { trackStoreClick } from '@/lib/storeClicks';

jest.mock('@/lib/storeClicks', () => ({
  ...jest.requireActual('@/lib/storeClicks'),
  trackStoreClick: jest.fn(),
}));

const trackStoreClickMock = trackStoreClick as jest.MockedFunction<typeof trackStoreClick>;

beforeEach(() => {
  trackStoreClickMock.mockReset();
});

describe('UpdateNoticeModal', () => {
  it('스토어 바로가기를 누르면 update_notice로 클릭을 기록한다', async () => {
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: '2번째 안내 보기' }));
    await user.click(screen.getByRole('link', { name: '스토어 바로가기' }));

    expect(trackStoreClickMock).toHaveBeenCalledTimes(1);
    expect(trackStoreClickMock).toHaveBeenCalledWith('update_notice');
  });

  it('업데이트 과정 보러가기는 스토어 클릭으로 기록하지 않는다', async () => {
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    await user.click(screen.getByRole('link', { name: '업데이트 과정 보러가기' }));

    expect(trackStoreClickMock).not.toHaveBeenCalled();
  });

  it('두 장의 안내 슬라이드를 노출하고 첫 슬라이드는 업데이트 과정 링크를 보여준다', () => {
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    expect(screen.getByRole('dialog', { name: '업데이트 안내' })).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(2);

    const link = screen.getByRole('link', { name: '업데이트 과정 보러가기' });
    expect(link).toHaveAttribute('href', 'https://blog.naver.com/hyundgn/224519204351');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('두 번째 점을 누르면 보조배터리 링크로 바뀐다', async () => {
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: '2번째 안내 보기' }));

    expect(screen.getByRole('button', { name: '2번째 안내 보기' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: '스토어 바로가기' })).toHaveAttribute(
      'href',
      PRODUCT_PROMO_URL,
    );
  });

  it('3초마다 다음 슬라이드로 자동으로 넘어가고, 마지막 다음에는 처음으로 돌아간다', () => {
    jest.useFakeTimers();
    try {
      render(<UpdateNoticeModal onClose={jest.fn()} />);
      expect(screen.getByRole('link', { name: '업데이트 과정 보러가기' })).toBeInTheDocument();

      act(() => jest.advanceTimersByTime(2999));
      expect(screen.getByRole('link', { name: '업데이트 과정 보러가기' })).toBeInTheDocument();

      act(() => jest.advanceTimersByTime(1));
      expect(screen.getByRole('link', { name: '스토어 바로가기' })).toBeInTheDocument();

      act(() => jest.advanceTimersByTime(3000));
      expect(screen.getByRole('link', { name: '업데이트 과정 보러가기' })).toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it('오늘은 그만 보기 버튼을 노출하지 않는다', () => {
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    expect(screen.queryByText('오늘은 그만 보기')).not.toBeInTheDocument();
  });

  it('X 버튼 클릭 시 onClose를 호출한다', async () => {
    const onClose = jest.fn();
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={onClose} />);

    await user.click(screen.getByRole('button', { name: '닫기' }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('배경 클릭 시 onClose를 호출하지만 팝업 내부 클릭은 닫지 않는다', async () => {
    const onClose = jest.fn();
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={onClose} />);

    await user.click(screen.getByRole('dialog'));
    expect(onClose).not.toHaveBeenCalled();

    await user.click(screen.getByRole('dialog').parentElement as HTMLElement);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

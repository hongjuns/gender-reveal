import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { UpdateNoticeModal } from './UpdateNoticeModal';
import { PRODUCT_PROMO_URL } from './ProductPromoBanner';

describe('UpdateNoticeModal', () => {
  it('두 장의 안내 슬라이드를 노출하고 첫 슬라이드는 보조배터리 링크를 보여준다', () => {
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    expect(screen.getByRole('dialog', { name: '업데이트 안내' })).toBeInTheDocument();
    expect(screen.getAllByRole('group')).toHaveLength(2);

    const link = screen.getByRole('link', { name: '보조배터리 만들러 가기' });
    expect(link).toHaveAttribute('href', PRODUCT_PROMO_URL);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('두 번째 점을 누르면 업데이트 과정 링크로 바뀐다', async () => {
    const user = userEvent.setup();
    render(<UpdateNoticeModal onClose={jest.fn()} />);

    await user.click(screen.getByRole('button', { name: '2번째 안내 보기' }));

    expect(screen.getByRole('button', { name: '2번째 안내 보기' })).toHaveAttribute('aria-current', 'true');
    expect(screen.getByRole('link', { name: '업데이트 과정 보러가기' })).toHaveAttribute(
      'href',
      'https://blog.naver.com/hyundgn/224387559374',
    );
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

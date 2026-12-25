'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { PRODUCT_PROMO_URL } from './ProductPromoBanner';
import { trackStoreClick, type StoreClickSource } from '@/lib/storeClicks';

interface UpdateNoticeModalProps {
  onClose: () => void;
}

const UPDATE_LOG_URL = 'https://blog.naver.com/hyundgn/224519204351';

// 좌우로 넘겨 보는 안내 슬라이드. 하단 버튼은 지금 보고 있는 슬라이드의 링크로 바뀐다.
const SLIDES: readonly {
  src: string;
  alt: string;
  ctaLabel: string;
  ctaHref: string;
  // 스토어로 가는 슬라이드만 클릭을 기록한다.
  trackSource?: StoreClickSource;
}[] = [
  {
    src: '/img/step1/update-notice-illustration-01.jpeg',
    alt: '우리 아기만의 특별한 보조배터리 만들기! 선물상자 증정',
    ctaLabel: '업데이트 과정 보러가기',
    ctaHref: UPDATE_LOG_URL,
  },
  {
    src: '/img/step1/update-notice-illustration-02.jpeg',
    alt: '버전2 업데이트: 받는 사람을 한 번에 등록하고, 관리까지 간편하게!',
    ctaLabel: '스토어 바로가기',
    ctaHref: PRODUCT_PROMO_URL,
    trackSource: 'update_notice',
  },
];

const AUTO_SLIDE_MS = 3000;

export function UpdateNoticeModal({ onClose }: UpdateNoticeModalProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  // 손가락으로 누르고 있는 동안에는 자동 넘김을 멈춘다.
  const [isHolding, setIsHolding] = useState(false);
  // 점을 눌러 같은 슬라이드로 가더라도 자동 넘김 타이머를 처음부터 다시 센다.
  const [autoSlideKey, setAutoSlideKey] = useState(0);
  const activeSlide = SLIDES[activeIndex];

  function handleScroll() {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  }

  function goToSlide(index: number) {
    setActiveIndex(index);
    setAutoSlideKey((key) => key + 1);
    const track = trackRef.current;
    track?.scrollTo?.({ left: index * track.clientWidth, behavior: 'smooth' });
  }

  // 3초마다 다음 슬라이드로, 마지막 다음에는 첫 슬라이드로 돌아간다.
  // activeIndex가 바뀌면(스와이프 포함) 타이머를 새로 시작한다.
  useEffect(() => {
    if (isHolding) return;
    const timer = setTimeout(() => goToSlide((activeIndex + 1) % SLIDES.length), AUTO_SLIDE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, isHolding, autoSlideKey]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="업데이트 안내"
        className="relative flex w-[350px] max-w-full flex-col items-center overflow-hidden rounded-[10px] bg-white"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="absolute right-5 top-[15px] z-10 flex size-[21px] cursor-pointer items-center justify-center border-0 bg-transparent p-0"
        >
          <span className="inline-flex size-[15px] -rotate-45 items-center justify-center">
            <Image src="/img/step1/close-icon.svg" alt="" width={15} height={15} />
          </span>
        </button>

        {/* 스와이프는 브라우저 기본 가로 스크롤 + scroll-snap으로 처리한다. */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          onPointerDown={() => setIsHolding(true)}
          onPointerUp={() => setIsHolding(false)}
          onPointerCancel={() => setIsHolding(false)}
          onPointerLeave={() => setIsHolding(false)}
          className="flex w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {SLIDES.map((slide, index) => (
            <div
              key={slide.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${SLIDES.length}`}
              className="relative aspect-[780/824] w-full shrink-0 snap-center"
            >
              <Image src={slide.src} alt={slide.alt} fill sizes="350px" className="object-cover" priority={index === 0} />
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => goToSlide(index)}
              aria-label={`${index + 1}번째 안내 보기`}
              aria-current={index === activeIndex}
              className={`h-2 cursor-pointer rounded-full border-0 p-0 transition-all ${
                index === activeIndex ? 'w-5 bg-ink' : 'w-2 bg-[#d9d9d9]'
              }`}
            />
          ))}
        </div>

        <div className="w-full p-5 pt-3">
          <a
            href={activeSlide.ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              if (activeSlide.trackSource) trackStoreClick(activeSlide.trackSource);
            }}
            className="flex h-[61px] w-full cursor-pointer items-center justify-center rounded border-0 bg-ink font-pixel text-base text-white transition hover:bg-ink/90"
          >
            {activeSlide.ctaLabel}
          </a>
        </div>
      </div>
    </div>
  );
}

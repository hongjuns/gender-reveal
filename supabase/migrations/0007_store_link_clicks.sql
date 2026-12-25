-- 스마트스토어 링크 클릭 기록. 어느 화면 버튼이 눌리는지만 센다(개인정보는 저장하지 않음).
create table if not exists store_link_clicks (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  -- 풍선 화면 배너에서 눌렀을 때만 채운다. 풍선이 지워져도 기록은 남도록 FK는 걸지 않는다.
  event_id uuid,
  created_at timestamptz not null default now(),
  constraint store_link_clicks_source_check
    check (source in ('update_notice', 'reveal_banner', 'manage_banner'))
);

create index if not exists idx_store_link_clicks_source_created_at
  on store_link_clicks (source, created_at);

-- 기록만 허용하고, 조회는 대시보드(서비스 롤)에서만 한다.
alter table store_link_clicks enable row level security;

create policy "Public can record store link clicks"
  on store_link_clicks
  for insert
  to anon
  with check (true);

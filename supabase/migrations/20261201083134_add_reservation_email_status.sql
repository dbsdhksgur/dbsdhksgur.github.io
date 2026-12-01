-- ============================================================
-- 예약 테이블에 이메일 발송 기록 컬럼 추가
-- 입력된 이메일 주소로 보낸 예약 확인 메일의 상태를 기록한다.
-- ============================================================

alter table public.reservations
  add column if not exists email_status  text,          -- sent / mock_sent / failed
  add column if not exists email_sent_at timestamptz;   -- 발송 시각

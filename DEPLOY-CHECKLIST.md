# 배포 체크리스트 (크레딧 리셋 후)

> Netlify Free 플랜 크레딧이 소진되어 **프로덕션 배포가 일시 정지**된 상태입니다.
> 크레딧은 **2026-12-02** (다음 결제 주기 시작)에 리셋됩니다.
> 그때까지는 커밋만 모아두고, 리셋 후 아래 순서대로 한 번에 배포합니다.

## 현재 상황 (2026-11-23 기준)

- 플랜: **Free** (월 300 크레딧)
- 현재 주기 시작: 2026-11-02
- **크레딧 리셋일: 2026-12-02** (태평양시간 00:00 ≈ 한국시간 12/2 오후 5시경)
- 프로덕션 배포: ⛔ 일시 정지 (`netlify deploy --prod` → Forbidden)
- 마지막 공개 반영 커밋: `b3dd6b1` (연락처 섹션 직전)

## 공개 대기 중인 변경 (코드 완료, 프로덕션 미반영)

- [ ] 연락처 섹션 (Instagram / Email / GitHub 아이콘 + 링크 자리)
- [ ] 예약 폼 이메일 입력란 + 연락처 "(본인 확인용)" 라벨
- [x] 이메일 DB 컬럼 — Supabase라 이미 원격 반영됨 (배포와 무관)

> GitHub `main`·GitHub Pages에는 모두 반영되어 있음. Netlify 프로덕션만 대기.

## 크레딧 리셋 후(12/2~) 할 일

1. 크레딧 복구 확인
   ```powershell
   netlify deploy --prod
   ```
   - `Forbidden`이 안 나오고 배포가 진행되면 복구된 것.
   - 또는 GitHub에 커밋을 push하면 자동 배포가 재개됨.

2. 배포 완료 후 공개 사이트에서 확인
   - https://canvas-n-glass.netlify.app
   - 이메일 입력란 / "(본인 확인용)" / 연락처 섹션 표시 확인
   - 후기·예약(이메일 포함) 저장 동작 확인

3. (선택) 연락처 링크 실제 값 주입
   - `index.html`의 `contactLinks` 객체에 instagram / email / github 값 입력

## 크레딧 절약 수칙 (평소)

- 변경은 모아서 한 번에 커밋/푸시 (배포 횟수 최소화)
- UI 확인은 GitHub Pages(https://dbsdhksgur.github.io) 또는 로컬 `netlify dev`
- 함수 테스트는 `netlify dev` 또는 draft 배포(`netlify deploy`, --prod 없이 → 크레딧 영향 적음)

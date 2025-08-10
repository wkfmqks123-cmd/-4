# Utility Dashboard Pro (Vite + React) — v4

요구사항을 반영한 새 프로젝트입니다.
- 카테고리: 요약, 전기, 수도, 가스-LPG, 가스-LN2
- 이번년도 평균, 사계절 평균, 이번달/이번년도 예상 사용량/금액, CO₂ 추정
- 경기도 안성시 일죽면 날씨/습도 (Open-Meteo, 안전 실패 처리)
- 무입력 10분 → 1분 간격 자동 화면 전환
- 데이터 입력 탭: CSV/JSON 붙여넣기 + 로컬 저장
- Vercel용 vercel.json 포함 (정적자산 우선, SPA 폴백)

## 로컬 실행
```bash
npm install
npm run dev
# http://localhost:5173
```

## Vercel 배포
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`
- `vercel.json`이 포함되어 있어 정적 자산은 그대로 서빙되고, 나머지는 `/index.html`로 폴백됩니다.

## 환경 변수(선택)
외부 API로 단가를 가져오려면 `.env`에 다음을 지정하세요:
```env
VITE_TARIFF_ELECTRICITY_URL=https://example.com/electricity.json
VITE_TARIFF_WATER_URL=https://example.com/water.json
VITE_TARIFF_LPG_URL=https://example.com/lpg.json
VITE_TARIFF_LN2_URL=https://example.com/ln2.json
```
각 응답은 `{ "unitPrice": number }` 형식.

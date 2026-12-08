# APC 국가별 템플릿 시안: 대한민국

Four Pillars Asia Digital Asset Policy Center(policy.4pillars.io)의 국가 페이지 템플릿을 새로 짜고, 대한민국 데이터로 끝까지 채운 시안입니다. 프로덕트팀 공유용입니다.

- 탭: 개요 · 기업 · 규제 · 라이선스 · 뉴스 (노션 "APC 나라별 템플릿" 확정안)
- 사이드바의 **템플릿 보기**를 켜면 블록마다 답하는 질문, 내용, 형식이 표시되고 **구성안** 탭이 생깁니다.
- 디자인 토큰(색, 글꼴 42dot Sans)은 policy.4pillars.io와 같습니다.

## 보기

빌드 없이 도는 정적 사이트입니다.

```sh
python3 -m http.server 8000 --directory site   # http://localhost:8000
```

Conductor에서는 **preview** 액션을 누르면 됩니다.

## 데이터 고치기

데이터는 `data/*.json`에 있고, 화면은 `site/data/kr.js`를 읽습니다.

| 파일 | 내용 |
|---|---|
| `data/regulation.json` | 국가 요약, 7항목 등급, 제도 문서, 규제 지도 주제, Can I do, 규제기관, 타임라인 |
| `data/vasps.json` | 라이선스 4종, 신고 사업자 명단, 심사·말소, 연도별 추이 |
| `data/companies.json` | 기업 포함 기준, 카테고리, 기업 프로필, 관계 |
| `data/news.json` | 뉴스, ASA 뉴스, 포필러스 리서치 |
| `data/meta.json` | 기준일, 헤더 한 줄 |

JSON을 고친 뒤:

```sh
python3 scripts/build-data.py   # data/*.json → site/data/kr.js
python3 scripts/bundle.py       # 파일 하나짜리 dist/apc-korea.html (슬랙·메일로 전달용)
```

# Maru Korea

외국인에게 한국 역사와 문화를 알려 주는 한국어·영어 정적 사이트. 빌드 과정 없이 `docs/`를 GitHub Pages로 서빙한다.

- 로컬 확인: `python3 -m http.server -d docs 8000`
- 새 글: `docs/posts/`와 `docs/en/posts/`에 같은 파일명으로 작성 → 두 `posts/index.html`에 카드 추가 → `docs/assets/articles.json`에 최신 `ts`로 항목 추가 → `docs/sitemap.xml`에 URL 추가
- 사진: `python3 tools/fetch_photo.py "<검색어>" docs/assets/images/<slug>-photo.webp 1200 800` 후 `photo-credits.json`에 등록. Commons 설명은 틀릴 수 있으므로 원소장처 기록과 대조한다.
- 카테고리: `history` 역사, `people` 인물, `heritage` 문화유산, `everyday` 생활문화, `place` 장소
- 홈 지도: 두 `index.html`의 `story-map` 구역. 새 장소를 다룬 글은 점과 목록을 함께 추가한다.

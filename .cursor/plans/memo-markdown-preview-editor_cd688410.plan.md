---
name: memo-markdown-preview-editor
overview: 메모 작성/편집 모달(`MemoForm`)에 마크다운 미리보기(토글 방식)를 추가하고, GFM + 코드 하이라이트 + (선택) HTML 허용을 안전하게 처리하도록 라이브러리 및 구현 단계를 정의합니다.
todos:
  - id: deps
    content: 마크다운 렌더링/플러그인/하이라이트 의존성 추가 (react-markdown, remark-gfm, rehype-raw, rehype-sanitize, react-syntax-highlighter)
    status: completed
  - id: markdown-viewer
    content: "`src/components/MarkdownViewer.tsx` 구현 (GFM + sanitize + code highlight + 외부 링크 정책)"
    status: completed
  - id: memoform-toggle
    content: "`src/components/MemoForm.tsx`에 편집/미리보기 토글 UI 및 렌더링 분기 추가"
    status: completed
  - id: security-verify
    content: raw HTML 허용 + sanitize 정책이 기대대로 동작하는지 샘플 입력으로 확인
    status: completed
  - id: optional-unify-viewer
    content: (선택) 상세 보기 모달/카드에서도 `MarkdownViewer`로 본문 렌더링 통일
    status: completed
isProject: false
---

# Mode: PLAN

## 목표

- 메모 작성/편집 모달(`[src/components/MemoForm.tsx](c:\Users\masocampus\Desktop\memo-app-base\src\components\MemoForm.tsx)`)에서 **토글(편집 ↔ 미리보기)**로 마크다운 뷰어 제공
- **GFM 기능**(테이블/체크박스/자동 링크/취소선/각주 등) 지원
- **코드블록 하이라이트** 지원
- 사용자가 요청한 **마크다운 내 HTML 허용**은 XSS 위험이 있으므로 **sanitize를 강제 적용**

## 라이브러리 선택 (Context7 근거)

- 렌더러: `react-markdown` (React 컴포넌트로 안전하게 마크다운 렌더)
  - `remarkPlugins`/`rehypePlugins`로 확장 가능
  - 예: `remark-gfm`을 붙여 GFM 지원 (`react-markdown` README 예시)
- GFM: `remark-gfm`
  - GFM 확장(autolink, tables, tasklists, footnotes, strikethrough) 제공 (`remark-gfm` README)
- HTML 허용(선택 기능이지만 사용자 요구): `rehype-raw` + `rehype-sanitize`
  - `react-markdown` 문서에서도 raw HTML 사용 시 `rehype-raw`를 쓰되 보안 주의를 강조하며, `rehype-sanitize`와 함께 사용 예시가 제공됨
- 코드 하이라이트: `react-syntax-highlighter`
  - `react-markdown` 문서에 `components.code` 오버라이드로 `react-syntax-highlighter`를 붙이는 예시가 있음

## UX 설계 (사용자 응답 반영)

- **토글 방식**: 상단에 `편집` / `미리보기` 세그먼트(또는 버튼 2개)
  - 편집: 기존 `<textarea>` 유지
  - 미리보기: 현재 `formData.content`를 마크다운으로 렌더
- 저장 시: 현재 로직 그대로(`content`는 마크다운 원문 문자열로 저장)

## 구현 구조 제안

### 1) 공통 마크다운 렌더 컴포넌트 분리

- 신규 파일: `[src/components/MarkdownViewer.tsx](c:\Users\masocampus\Desktop\memo-app-base\src\components\MarkdownViewer.tsx)`
  - Props 예시
    - `content: string`
    - `className?: string`
  - 내부에서 `react-markdown` + `remark-gfm` + `components.code`(syntax highlight) + `rehype-raw` + `rehype-sanitize` 구성
  - 링크/이미지 정책
    - `a` 컴포넌트를 오버라이드해 `target="_blank" rel="noopener noreferrer"` 적용

### 2) MemoForm에 토글 상태 추가

- 수정 파일: `[src/components/MemoForm.tsx](c:\Users\masocampus\Desktop\memo-app-base\src\components\MemoForm.tsx)`
  - 새 state: `const [viewMode, setViewMode] = useState<'edit' | 'preview'>('edit')`
  - `editingMemo`가 바뀌거나 모달이 열릴 때 `viewMode`를 기본값(`edit`)으로 리셋
  - 내용 섹션에서
    - `viewMode === 'edit'` → 기존 `<textarea>`
    - `viewMode === 'preview'` → `<MarkdownViewer content={formData.content} />`

### 3) (선택) 상세 모달도 동일 렌더러로 통일

- 이미 추가된 상세 모달이 있다면(예: `[src/components/MemoViewer.tsx](c:\Users\masocampus\Desktop\memo-app-base\src\components\MemoViewer.tsx)`)
  - 현재는 `whitespace-pre-wrap`로 plain text 렌더링일 가능성이 높으므로
  - 본문 렌더링을 `<MarkdownViewer content={memo.content} />`로 교체하면 앱 전체 일관성 확보
  - 단, 이번 요청 범위를 “편집기능”으로만 제한하려면 이 단계는 보류 가능

## 보안/정책 (HTML 허용 요구 대응)

- `rehype-raw`는 마크다운 내 HTML을 실제 노드로 렌더링하므로 XSS 표면이 커짐
- 따라서 **반드시 `rehype-sanitize`를 함께 적용**하고, 허용 태그/속성 allowlist를 명시
  - 기본 정책(안전 우선): 스크립트/iframe/style 등 위험 요소는 차단
  - 필요한 최소 태그만 허용 (예: `p`, `strong`, `em`, `a[href]`, `code`, `pre`, `table` 등)

## 스타일링 계획

- 미리보기 영역에 가독성 클래스 적용
  - 예: `text-gray-800 text-sm leading-relaxed` + `prose`를 쓰고 싶다면 Tailwind Typography 플러그인 여부 확인 후 도입
- 코드블록은 `react-syntax-highlighter` 테마(Prism 스타일) 사용

## 작업 순서

- 의존성 추가
  - `react-markdown`, `remark-gfm`, `rehype-raw`, `rehype-sanitize`, `react-syntax-highlighter`
- `MarkdownViewer` 컴포넌트 구현
- `MemoForm`에 토글 UI + 렌더링 분기 적용
- (선택) 상세 보기에서도 동일 렌더러 적용
- 타입체크/린트/빌드 및 기본 동작 확인

## 수동 테스트 체크리스트

- 편집 ↔ 미리보기 토글 시 내용이 즉시 반영
- GFM: 테이블/체크박스/자동 링크/취소선/각주 렌더 확인
- 코드블록: 언어 지정(

````ts`) 시 하이라이트 적용

- HTML: 허용된 태그만 렌더되고, 위험한 태그(예: iframe/script)는 제거/무시되는지 확인
- 저장/편집 흐름은 기존과 동일하게 동작


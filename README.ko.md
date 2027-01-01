> 언어: **한국어** · [中文](README.zh.md) · [English](README.md) · [日本語](README.ja.md)
> **CI 푸시 규칙(2026-12-07 추가, 장기 유효)**: 푸시하기 전에 반드시 로컬에서 전체 검증을 실행하고 CI 검사가 모두 통과(초록)한 것을 확인한 뒤 푸시하세요. 푸시 후에 검증하거나 CI가 빨간 뒤에 수정하는 것은 금지입니다. "푸시 후 문제"가 계속 이메일 알림을 유발합니다. README 변경도 4개 언어를 모두 동기화한 뒤 푸시하세요.


# 터널 · 90초

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

**불타는 도로 터널을 배경으로 한 생존 판단 게임.** 30미터 앞에서 화물차가 타고 있습니다. 당신은 장거리 침대버스의 승객입니다. 모든 선택이 당신을 죽일 수 있고, 되돌릴 수 없습니다.

**[👉 브라우저에서 플레이](https://dujeongil-galaxy.github.io/tunnel-fire-escape-sim/)**

## 무엇인가

브라우저에서만 돌아가는, 의존성 없는 텍스트 시뮬레이션입니다. 소방 안전 훈련용으로 만들어진 것이며, **실패 엔딩이 곧 교재**입니다.

실제 사고의 재현이 아니고 실존 인물을 지칭하지 않습니다. 시나리오는 허구이며, 탈출 지식은 일반적인 여객·터널 소방 안전 상식을 따릅니다.

- **53개 노드, 16개 엔딩** — 그중 살아 나오는 것은 **1개**.
- **3단계 난이도**, 타이머 규칙이 다릅니다.
- **매 판 주 경로가 다릅니다**: 연기가 차 앞/뒤 어디로 들어오는지, 문이 열리는지(열림 / 변형되어 끼임 / 밸브 파손), 열리는 창이 몇 개인지, **초록 문이 왼쪽·오른쪽·뒤쪽 중 어디이며 몇 미터인지**, 비상 밸브 손잡이가 아직 멀쩡한지, 선택지 순서까지 매번 달라집니다. 지난 판의 정답이 이번 판에서는 죽는 선택이 됩니다. 시작 화면의 카드가 이번 판의 배치입니다.
- **90초는 절대선**: 90초를 넘기면 죽습니다. 95초, 100초 같은 유예는 없습니다. 진짜 연기는 "거의 다 왔다"고 5초를 더 주지 않습니다.
- **돌발 상황은 팝업이 아니라 갈림길입니다**: 망치가 튕겨 나가거나 손잡이가 부러지거나 도와주던 사람이 끌려가는 순간, 화면이 별도의 장면으로 전환되고 그 자리에서 선택해야 합니다. 거기서 고른 것은 당신이 서 있는 위치(차 안 / 문 / 창 / 터널)와 손에 든 것을 바꾸고, 주 경로는 **바뀐 상태에서** 다시 뻗어 나갑니다. 원래 각본으로 돌아가지 않습니다. 도구를 잃으면 그 도구에 기댄 경로가 끊기고, 되찾으면 막혀 있던 문이 다시 선택지가 됩니다.
- **등급 N / R / SR / SSR** — 나온 시간과 들이마신 연기로만 계산되며, 입력하는 값이 아닙니다.
- **업적 23개**, Steam 방식: 해금 / 미해금 / 숨김(미달성 시 `???`).
- **글로벌 달성률**: 저장소에 Star하면 통계에 참여합니다.
- **4개 언어**, 다크 UI, 모바일 지원, 광고·추적 없음.
- **손그림 장면 68장**: 각 장면마다 한 장씩, [갤러리](sketches/game-index.html)에서 글 없이도 줄거리를 따라갈 수 있습니다.

## 왜 이렇게 설계했나

**유지 규칙 — 업데이트 팝업**: 모든 변경(새 기능, 수정, 리소스 추가 포함)은 네 언어의 업데이트 팝업을 함께 갱신해야 합니다. `news.kicker` 버전을 다음으로 올리고 이번 변경을 `news.items` 맨 앞에 넣으세요. 오래된 버전 번호를 계속 표시하지 마세요(예: v32에 그대로 두기). `index.html`의 리소스 버전 `?v=`도 함께 올려야 합니다. `scripts/verify-news.cjs`가 이 규칙을 검사합니다.

타이머는 읽기 속도를 재지 않습니다. 글자가 다 나타난 뒤에 시작합니다. 여기서 시험하는 것은 **판단**이지 문해력이 아니기 때문입니다.

사망 화면에는 항상 복기가 붙습니다. 무엇이 잘못이었고, 그 뒤에 어떤 생리학·장비 원리가 있는지.

## 로컬 실행

```bash
git clone https://github.com/dujeongil-galaxy/tunnel-fire-escape-sim.git
cd tunnel-fire-escape-sim
```

`index.html`을 열면 끝. 빌드도 의존성도 없습니다. `?lang=zh|en|ko|ja`로 언어를 강제할 수 있습니다.

## 글로벌 통계

달성률은 GitHub Actions가 issue에서 집계합니다. **서버도, 데이터베이스도, Cloudflare도 필요 없습니다.** 중국 본토에서 바로 접속됩니다.

- 한 판을 마친 뒤 「세계 순위에 기록 제출」을 누르면 미리 채워진 issue가 열리고, Submit만 누르면 끝입니다.
- 제출 본문은 **이번 판이 생성한 한 줄**입니다: `<!-- TFE2 d=… t=… sm=… r=… path=start:0,look:6,… -->`. 경로가 곧 기록입니다.
- `.github/workflows/global-stats.yml`이 엔진에서 `graph.json`을 다시 만들고 규칙 자체 테스트를 돌린 뒤, `scripts/aggregate.js`가 issue를 검증해 `stats.json`을 만듭니다. 다음 경우는 전부 폐기됩니다: issue가 **작성 후 수정됨**(GitHub 타임스탬프 기준), 본문이 템플릿과 한 글자라도 다름, `path`에 `graph.json`에 없는 간선이 있음, 시간이 경로 비용 합과 다름, 90초 초과, 등급이 재계산 결과와 다름. 업적도 서버가 경로에서 다시 계산하며 클라이언트가 보낸 업적 목록은 신뢰하지 않습니다.
- 페이지는 같은 출처의 `stats.json`을 읽어 업적 벽에 `달성 인원 / 플레이어 수`를 표시합니다. 비율은 누구나 볼 수 있고, **Star가 결정하는 것은 "집계 대상인지"** 입니다. 작성자가 stargazers 목록에 있는 issue만 집계되므로 로컬에서 "Star했다"고 위조할 여지가 없습니다.
- 몰래 보내는 데이터는 없습니다. 쿠키도, IP도, 분석 도구도 없으며 Submit을 누르기 전에는 네트워크 요청 자체가 없습니다.

직접 입력할 곳도, 손으로 갱신할 기록도 없습니다. 다시 플레이하고 새 판을 제출하세요.

## 면책

교육·훈련용입니다. 실제 소방 훈련을 대체하지 않으며 특정 사고의 조사 결과가 아닙니다. 실제 연기를 만나면 몸을 낮추고, 초록 표지를 따라 횡단 통로로 가십시오.

MIT 라이선스.

---

## 친구 사이트

같은 작가의 자매 사이트, 양방향 링크 (저장소 생성 순):

- [ShuangxiuGo](https://dujeongil-galaxy.github.io/shuangxiugou/) — 실제 주말 평가를 위한 기업 평점
- [Dating Data Fact-Check](https://dujeongil-galaxy.github.io/dating-data-factcheck/) — 연애 데이터 사실 확인·사기 예방 가이드
- [Why I Like Korea](https://dujeongil-galaxy.github.io/why-i-like-korea/) — 고양이, 친절, 그리고 맑은 애정
- [Putian Hospital List](https://dujeongil-galaxy.github.io/putian-hospital-list/) — 진료 전 확인하는 공개 데이터 목록
- [ETC Fees, Compared](https://dujeongil-galaxy.github.io/etc-fee-comparison/) — 완성차 ETC·운전보조 요금 비교
- [Chengdu Metro: 16 Years](https://dujeongil-galaxy.github.io/chengdu-metro-16-years/) — 한 노선이 758km까지, 시각화
- [Do Crabs Feel Pain?](https://dujeongil-galaxy.github.io/crab-pain/) — 갑각류의 통증에 관한 기록
- [Japan Incident Records](https://dujeongil-galaxy.github.io/jp-attacks/) — 두 사건의 공개 기록
- [Tunnel Fire Escape Guide](https://dujeongil-galaxy.github.io/tunnel-fire-escape/) — 이 주제의 한 페이지 버전
- [After the Camps](https://dujeongil-galaxy.github.io/internet-addiction-camps/) — 2016년 자오창 사건 기록
- [자녀 교육 · Switch 환불 논쟁](https://dujeongil-galaxy.github.io/parenting-switch-refund-debate/) — 모은 돈으로 산 콘솔이 환불된 자녀 교육 논의
- [휴대폰 도난 응급 체크리스트](https://dujeongil-galaxy.github.io/phone-stolen-emergency-guide/) — 휴대폰 도난 시 30분 응급 체크리스트

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目

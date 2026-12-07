# 비화령 · 고갯바람과 물소리

[고화질 풍경 주행](https://curbsidecroaker.github.io/bihwaryeong-ride/) · [고화질 직접 운전](https://curbsidecroaker.github.io/bihwaryeong-ride/?drive=1) · [경량 운전판](https://curbsidecroaker.github.io/bihwaryeong-ride/drive/)

고화질 풍경 주행은 115개 장면을 도는 Three.js 오토바이 여행입니다. 첫 1080p 영상이 재생되는 동안 3D 지형과 텍스처를 불러옵니다. 준비되면 같은 주행 시각에서 실시간 카메라로 넘어갑니다. 화면을 드래그하면 주변을 살펴볼 수 있습니다. 휠이나 두 손가락으로 화각을 조절합니다. 장면과 소리, 일시정지, FHD·QHD 화질은 아래에서 선택합니다.

고화질 화면에서 **직접 운전**을 누르면 같은 장소에서 가속·조향·제동을 직접 조작합니다. 처음부터 고화질 직접 운전 링크로 열면 출발 지점의 풍경과 바이크를 먼저 받습니다. 가속과 조향을 하면서 나머지 지형을 불러오고, 준비된 고화질 장면으로 위치·속도·조향을 넘깁니다. W·A·S·D, 방향키 또는 터치 버튼을 사용합니다. 경량 운전판은 119개 구간을 따라 주변 풍경을 나누어 불러옵니다.

## 빌드

`npm ci`와 `npm run build`를 실행하면 장면과 운전용 JavaScript를 다시 생성합니다. 프로젝트 폴더에서 정적 HTTP 서버를 실행하면 같은 페이지를 로컬에서도 열 수 있습니다. 배포본에는 빌드 결과가 포함되어 있습니다.

장면과 카메라 코드는 `src/landscape/`, 운전 물리와 터치 입력은 `src/drive/`에 있습니다. 지형·조형·이미지의 출처와 현장 녹음의 저작자·라이선스는 [제작 자료](credits/landscape.md), [운전판 자료](credits/driving.md), [음원 목록](credits/recordings.json)에 있습니다. 산지 표고와 일부 항공사진은 [일본 국토지리원](https://maps.gsi.go.jp/development/ichiran.html) 자료를 가공했습니다. [Three.js 라이선스](credits/THREE-LICENSE.txt)

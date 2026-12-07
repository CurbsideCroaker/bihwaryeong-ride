## 제작 자료

첫눈의 북벽은 돗토리현 다이센의 모토다니에서 올려다보는 북벽을 참고했습니다. 일본 국토지리원 표고 타일과 정사사진을 같은 격자에 맞춰 봉우리, 골과 암릉의 실루엣을 구성하고 서북쪽에서 들어오는 빛의 지형 그림자를 계산했습니다. 고도와 거리는 주행 공간에 맞췄고, 길과 계류의 갈래, 오두막과 잔설은 창작입니다. 가까운 자갈의 표면은 Poly Haven의 CC0 [River Small Rocks](https://polyhaven.com/a/river_small_rocks)를 사용합니다. [다이센 관광국 모토다니 현장 사진](https://tourismdaisen.com/spot/13/) · [일본 국토지리원 타일](https://maps.gsi.go.jp/development/ichiran.html).


바위 그늘의 산당은 돗토리현 미토쿠산 산부쓰지 나게이레도에서 영감을 받았습니다. 응회각력암과 주상절리가 발달한 안산암 용암이 만나는 곳에 패인 천연 바위 그늘, 좁고 긴 마루와 비탈에 디딘 목조 기둥을 참고했습니다. 절벽과 누각, 해안에서 계류로 이어지는 주행로는 창작입니다. [산부쓰지](https://www.mitokusan.jp/) · [돗토리현 지질 해설](https://www.pref.tottori.lg.jp/33903.htm).


송도 오련포는 돗토리현 우라도메 해안 시라와라와 나타네고토에서 영감을 받았습니다. 일본 국토지리원의 표고·정사사진 타일을 가공해 섬의 위치와 암벽 형상을 만들었습니다. 암벽의 큰 절리는 Poly Haven의 CC0 [Rock Face 03](https://polyhaven.com/a/rock_face_03) 색·법선 질감을 수직면에 투영했습니다. 수심은 해안선까지의 거리로 추정했으며, 솔길과 전망 길은 창작입니다. [돗토리시 나타네고토 사진](https://www.torican.jp/spot/detail_1426.html) · [시라와라 해안](https://www.torican.jp/spot/detail_1160.html) · [GSI Tiles, 표고 및 전국 최신 사진](https://maps.gsi.go.jp/development/ichiran.html).


해풍 사구는 돗토리 사구의 말등(馬の背), 사면 아래 오아시스와 해송 경계에서 영감을 받았습니다. 일본 국토지리원의 표고 타일을 말등 일대에서 추출해 회전·축소했습니다. 라이더의 길과 걸어가는 인물은 창작입니다. [돗토리시 말등 사진](https://www.torican.jp/spot/detail_3085.html) · [GSI Tiles](https://maps.gsi.go.jp/development/ichiran.html#dem). 모래 재질과 해질녘 하늘에는 Poly Haven의 CC0 [Sand 02](https://polyhaven.com/a/sand_02), [Coast Sand 02](https://polyhaven.com/a/coast_sand_02), [Qwantani Sunset](https://polyhaven.com/a/qwantani_sunset_puresky)를 사용했습니다. 완성 에셋과 원자료 재생성 스크립트를 포함했습니다.


바위문과 동굴 천장에 쓰인 사진 기반 암석 재질은 Poly Haven의 CC0 자료 [Marble Cliff 02](https://polyhaven.com/a/marble_cliff_02)와 [Marble Cliff 04](https://polyhaven.com/a/marble_cliff_04)입니다. 다운로드와 해시 검증은 `python grotto-textures.py`로 재현할 수 있습니다.

백접동(百疊洞)은 야마구치현 아키요시도의 입구 계류와 백매접시(百枚皿), 황금기둥에서 영감을 받았습니다. 주행로와 동굴은 비화령을 위해 설계했습니다. 원본 현장 사진은 자료로만 열람했고 석회 둑, 수면과 동굴 벽은 코드로 생성합니다. [야마구치현 현장 사진](https://yamaguchi-tourism.jp/spot/detail_14475.html) · [미네시 아키요시도 안내](https://www.karusuto.com/spot/akiyoshido/).


계곡의 중경과 원경 수목은 Poly Haven의 CC0 모델 [Island Tree 02](https://polyhaven.com/a/island_tree_02)와 [Tree Small 02](https://polyhaven.com/a/tree_small_02)를 Blender에서 빛 방향을 맞춰 직접 렌더했습니다. 생성한 RGBA 이미지가 소스에 들어 있습니다. 다시 굽는 명령은 `python ravine-trees.py "Blender 실행 파일 경로"`입니다.

단풍 팔봉협은 오이타현 신야바케이의 히토메핫케이(一目八景)에서 영감을 받았습니다. 나카쓰시의 현장 사진에서 응회암이 수관을 뚫고 드러나는 비율과 절리 방향을 참고했습니다. 능선과 주행 경로를 새로 설계했고 바위 재질은 아래 공개 스캔, 단풍 잎은 직접 그린 일곱 갈래 잎과 가지 질감을 사용했습니다. 아소에서 이곳으로 이어지는 길은 창작입니다. [나카쓰시 히토메핫케이](https://www.city-nakatsu.jp/doc/2013101800019/) · [오이타현 지질 자료](https://www.pref.oita.jp/uploaded/attachment/196520.pdf).


고원 지표에는 Poly Haven의 CC0 항공 스캔 [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock)을 사용했습니다. 억새 이삭, 방목지 울타리와 소는 코드로 만든 입체 형상입니다.

억새 바람재의 오름과 외륜산 능선에는 일본 국토지리원 지리원 타일의 표고 자료를 회전·축소해 사용했습니다. 산정의 오목한 실루엣과 아소의 적갈색 송이층은 실제 자료를 참고했고 도로와 목초지 배치는 창작입니다. [GSI Tiles 표고](https://maps.gsi.go.jp/development/ichiran.html#dem) · [아소 지오파크 고메즈카](https://www.aso-geopark.jp/geosites/geosite04.html). 빌드에 필요한 표고 PNG는 assets에 포함되며, 원자료 재표본화는 python aso-relief.py로 할 수 있습니다.


원시림의 수피·부엽토·뿌리 표면에는 Poly Haven의 CC0 스캔 [Bark Brown 02](https://polyhaven.com/a/bark_brown_02), [Forest Ground 04](https://polyhaven.com/a/forest_ground_04), [Roots](https://polyhaven.com/a/roots)를 사용했습니다.

수해의 얼음풍혈은 아오키가하라 원시림과 후가쿠 풍혈의 검은 용암, 얽힌 뿌리, 천장에서 물이 떨어져 자란 얼음을 참고했습니다. 백사호 물가에서 시작하는 숲길과 그 옆의 무너진 동굴은 비화령의 독자 지형입니다. 참고한 현장 사진은 배포물에 포함하지 않습니다. [야마나시현 원시림 자료](https://www.yamanashi-kankou.jp/aokigaharajukai/) · [후가쿠 풍혈 운영사 사진](https://www.mtfuji-cave.com/en/wind_cave/)


유황재는 노보리베쓰 지옥계곡에서 보이는 적갈색·회백색 지표와 분기공을, 백사호는 오소레잔 우소리호의 흰 물가와 그 뒤를 두르는 산지, 바람개비를 참고했습니다. 두 실재 명승은 홋카이도와 아오모리에 따로 있습니다. 작품에서는 바닷가 포구에서 하나의 분수령을 넘어 호숫가로 내려가도록 독자적인 도로와 지형을 설계했습니다. [홋카이도 지옥계곡 · JNTO](https://www.japan.travel/en/japans-local-treasures/hokkaidos-hell-valley/) · [오소레잔 · 아오모리현 관광 안내](https://aomori-tourism.com/en/feature/detail_76.html)


암문에는 Poly Haven의 CC0 촬영 재질을 겹쳐 썼습니다. 암벽의 가까운 면과 실금, 길바닥의 자갈에 쓰인 사진과 노멀 맵이 소스에 들어 있습니다. 같은 배포 파일은 `python arch-materials.py`로 다시 받을 수 있습니다. [Rock Face 04](https://polyhaven.com/a/rock_face_04) · [Marble Cliff 05](https://polyhaven.com/a/marble_cliff_05) · [Gravel Road](https://polyhaven.com/a/gravel_road)

청조암문은 노토반도 간몬의 사진에서 해식동굴 안쪽의 어두운 윤곽과 바깥쪽에 겹치는 해안을 참고했습니다. 도로가 통과하는 구멍과 근처의 작은 물길은 이 작품의 지형에 맞춰 조형했습니다. [간몬 · 이시카와현 관광 안내](https://www.ishikawatravel.jp/en/spots/ganmon/)


은파 다락논은 시로요네 센마이다에서 논둑의 굽은 선과 바다의 수평선이 한 화면에 겹치는 모습을 참고했습니다. 필지의 높이와 곡선, 물길은 비화령의 도로 경사에 맞춰 생성합니다. [이시카와현 관광 안내](https://www.ishikawatravel.jp/en/spots/senmaida-rice-terraces/)


후타미우라의 메오토이와 사진에서 높낮이가 다른 바위와 그 사이로 처지는 금줄, 수평선에 낮게 걸리는 해의 관계를 참고했습니다. 여명포의 암초와 갯길은 주행 시점에 맞춰 별도로 조형했습니다. 조간대의 잔자갈은 Poly Haven의 CC0 사진 표면을 사용했습니다. [Coast Sand 01](https://polyhaven.com/a/coast_sand_01) [이세시 관광협회](https://en.ise-kanko.jp/recommend/futamiarea/)


비취협은 다카치호 협곡의 굽은 주상절리와 수면에 닿는 폭포에서 착안해 원래 주행 경로에 맞추어 설계했습니다. [다카치호 관광협회](https://takachiho-kanko.info/sightseeing/18/)
새벽 하늘은 CC0 HDRI를 선형 노출로 압축하고 비취협의 채광 방향에 맞춰 회전했습니다. [Kloppenheim 06 Pure Sky](https://polyhaven.com/a/kloppenheim_06_puresky)

암벽, 이끼, 길바닥 사진 텍스처는 Poly Haven의 CC0 자료를 사용했습니다. [Rock Face](https://polyhaven.com/a/rock_face) · [Mossy Rock](https://polyhaven.com/a/mossy_rock) · [Forest Floor](https://polyhaven.com/a/forest_floor)

물가의 바위와 측벽의 돌출부에는 사진측량 모델의 실제 형상과 원래 UV를 보존해 배치했습니다. 원본 모델과 표면 지도의 라이선스는 CC0입니다. [Rock Face 01](https://polyhaven.com/a/rock_face_01) · [Rock Face 02](https://polyhaven.com/a/rock_face_02) · [Rock Moss Set 01](https://polyhaven.com/a/rock_moss_set_01)


백운산성은 다케다 성터에서 운해 위로 석축이 드러나는 경관에 착안했습니다. 천수와 망루, 해자는 비화령의 길에 맞추어 새로 설계했습니다. [효고현 공식 관광 안내](https://www.hyogo-tourism.jp/world/spot/detail_1058.html)

월림 종루에 이르는 숲은 닛코 삼나무 가로수길에서 착안했습니다. 바위문과 숲, 범종과 종루는 이 주행로에 맞추어 새로 설계했습니다. [닛코 공식 관광 안내](https://www.visitnikko.jp/en/spots/nikko-kaido-suginamikimichi/)

물 위의 무대와 배우가 드나드는 지붕 있는 다리는 미야지마 이쓰쿠시마 신사의 노무대를 참고했습니다. 갈대섬의 배치와 소나무 그림, 춤과 음악은 이 작품을 위해 만들었습니다. [일본 노가쿠협회](https://www.nohgaku.or.jp/en/journey/shima_miyajima)

매화 물다리는 교토 난젠지 수로각에서도 볼 수 있는 벽돌 홍예 형식을 썼습니다. 비화령에서는 계곡을 비스듬히 가로지르는 일곱 아치 중 하나로 주행로가 들어갑니다. [교토시 수로각 자료](https://biwakososui.city.kyoto.lg.jp/place/detail/32)

솔개포는 창작한 포구입니다. 배가옥의 아래층에 배를 들이고 위층에 방을 둔 구조는 교토부 이네의 후나야를 참고했습니다. [교토 관광 안내](https://www.kyototourism.org/en/sightseeing/530/)

사찰, 마을, 라이더, 길 주변 지형, 질감과 기본 악보를 이 장면용 코드로 제작했습니다. 환경음 편집에는 현장 녹음도 사용했습니다. 원경 산형은 [일본 국토지리원 GSI Tiles DEM10B](https://maps.gsi.go.jp/development/ichiran.html#dem)의 구로베 협곡·쓰루기다케 일대 표고를 재표본화하고 높이와 거리를 장면에 맞춰 가공했습니다. 산림, 바위색, 드리운 그림자와 안개를 별도로 계산했습니다. 고도 타일을 다시 구울 때에는 `python hida.py`를 실행합니다. 타일을 내려받지 않아도 동봉한 PNG로 주행과 빌드를 할 수 있습니다. 카메라와 주행에는 Meng To가 공개한 Cloud Pass의 세 기법을 참고했습니다.

- [라이더 중심 어안과 돌리 줌](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/scroll-fisheye-dolly-zoom)
- [무한 주행과 시차](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/endless-riding-parallax)
- [입자와 입체 구름](https://github.com/MengTo/Skills/tree/main/agent-skills/3d/ride-particles-and-clouds)

렌더러는 Three.js r170과 같은 배포판의 Reflector를 사용합니다. 라이선스 전문은 `THREE-LICENSE.txt`에 있습니다. [Three.js](https://github.com/mrdoob/three.js)




굽이치는 돌병풍은 효고현 도요오카 겐부도 공원의 세이류도(青龍洞)에서 본 휘어지는 주상절리와 그 아래 못을 참고했습니다. 절리, 수면, 길, 옛 나루는 코드로 새로 구성했습니다. [도요오카 관광 공식 현장 사진](https://toyooka-tourism.com/recommend/culture/gembudo/).

두 바다의 솔다리는 교토부 미야즈시 아마노하시다테를 남쪽에서 내려다본 구도를 참고했습니다. 일본 국토지리원 지리원 타일의 표고, 해안선과 정사사진을 가공하고 솔숲과 움직이는 배를 더했습니다. 물결, 길, 나루, 찻집, 빛과 축척은 비화령에 맞게 창작했습니다. [미야즈시 세계유산 추진위원회 현장 사진](https://hashidate.org/eng/hashidate/index.html) · [가공한 국토지리원 타일](https://maps.gsi.go.jp/development/ichiran.html).

물안개 피는 초가는 교토부 미야마 기타 마을의 합동 방수 장면에서 출발했습니다. 가공한 국토지리원 표고·벡터 건물·정사사진을 썼습니다. 자료는 놓인 건물의 종류를 특정하지 않습니다. 도로, 건물의 세부 형상과 선택, 초가 주변의 물줄기, 계절과 축척은 연출했습니다. [실제 마을 사진](https://miyamanavi.com/sightseeing/kayabuki-no-sato) · [현장 방수 사진](https://miyamanavi.com/media/detail/kayabuki-water-discharge) · [국토지리원 벡터 타일](https://maps.gsi.go.jp/development/vt.html).

## 다섯 줄기의 숲

20분 24초부터 미야마의 유라강 유역을 떠나 분수령을 넘어 가쓰라강 지류인 가타나미강 상류로 들어갑니다. 교토부 현장 사진을 참고해 땅을 짚고 다시 자라난 아시우삼나무를 한 개의 연속된 뿌리·줄기 메시로 조형했습니다. 물가 고사리, 바위, 진달래과 관목과 반대편 사면을 따라 놓은 나무다리가 나무의 크기를 가늠할 기준이 됩니다. 고갯길은 국토지리원의 표고와 항공사진을 바탕으로 거리와 경사를 연출했습니다. 원본 나무와 실제 보호구역의 도로를 그대로 측량한 경로는 아닙니다. [교토부의 현장 사진](https://www.pref.kyoto.jp/modelforest/tenjounoki10/keihoku.html) · [교토부 자연환경보전지역](https://www.pref.kyoto.jp/shizen-kankyo/hozen12.html) · [국토지리원 타일](https://maps.gsi.go.jp/development/ichiran.html)

나무는 `sculpt.py`, `layered-cedar.js`, 지형과 식생은 `katanami.js`, 개울 세부는 `forest-floor.js`, 마을 가옥은 `kaya-weather.js`와 `miyama-farmhouse.js`에서 수정할 수 있습니다. 단계별 모양을 바꾸려면 수정 뒤 `npm run build`를 실행합니다. 필요한 모델, 질감, 음향은 모두 포함했습니다.

일본삼나무 수피 스캔은 Charlotte Baglioni의 CC0 자료입니다. 오래된 목질과 숲 바닥, 보수 전후의 갈대 지붕에는 Rob Tuytel의 CC0 자료를 사용했습니다. [Japanese Cedar Bark](https://polyhaven.com/a/japanese_cedar_bark) · [Bark Brown 01](https://polyhaven.com/a/bark_brown_01) · [Forest Leaves 02](https://polyhaven.com/a/forest_leaves_02) · [Reed Roof 03](https://polyhaven.com/a/reed_roof_03) · [Thatch Roof Angled](https://polyhaven.com/a/thatch_roof_angled)

## 호수에 남은 집의 불빛

21분 36초부터 가타나미강 상류에서 영감을 얻은 숲길이 좁은 계류와 산허리를 지나 아마와카호에서 영감을 얻은 호수로 이어집니다. 22분 56초에 호수 뒤의 고개로 넘어갑니다. 길의 거리, 높이, 시간대는 연출했습니다. 삼나무의 곁가지를 곡선으로 다시 만들고, 양지 쪽 줄기의 갈라진 수피와 가지 갈림에 붙어 자라는 고사리를 더했습니다.

아마와카호 아트 프로젝트의 참가자들은 수몰 이전의 집 자리에 불을 띄웠습니다. 이 장면은 국토지리원의 1970년대 촬영분과 현재의 표고·정사사진을 맞춰 세 구역의 지붕 후보를 눈으로 판독한 뒤 물속에 해당하는 곳에 빛을 놓았습니다. 지형 축척, 부표, 수면과 나루는 창작했습니다. 조명의 좌표는 실제 행사 측량값과 다를 수 있습니다. [세쓰난대의 현장 기록](https://www.setsunan.ac.jp/news/detail/6408) · [댐 관리자의 설치 구역 도면](https://www.kkr.mlit.go.jp/plan/happyou/thesises/2023/lbhrsn000000m6z2-att/a1684913592899.pdf) · [국토지리원 자료](https://maps.gsi.go.jp/development/ichiran.html)

호수 지형과 수면은 `amawaka.js`, 수면의 불빛과 나루·수풀은 `amawaka-bank.js`, 옛 지붕 판독 표본은 `lamp-survey.py`에 있습니다. `python amawaka-audio.py`는 이전에 합성한 숲 구간 음원에 개울, 갈대, 물가의 바람을 이어 붙이고 영상용 WAV와 브라우저용 AAC를 함께 생성합니다.

호수 너머 산등성이는 국토지리원 표고에서 따로 뽑았습니다. 호반의 굽은 소나무와 나룻배는 `amawaka-pines.js`, 진입 계류와 길어깨의 낙엽·자갈은 `amawaka-verge.js`, 원경의 능선은 `amawaka-rim.js`에서 조정합니다.

## 산문에 걸린 운해

22분 56초부터 호숫가가 좁아지고 길은 낮은 안개를 지나 가메오카 분지 서쪽 산허리로 올라갑니다. 센주지에서 촬영한 옛 현장 사진의 산문 너머 능선과 새벽빛을 참고했습니다. 산문, 길과 석축은 비화령에서 볼 수 있는 각도에 맞게 새로 설계했습니다. 이동 거리와 시간대 변화를 압축했습니다. [교토부의 현장 사진](https://www.pref.kyoto.jp/co-kyoto/goout/240703.html) · [센주지 접근 지도](https://tokonagesan.kyoto.jp/access.html) · [가메오카시의 단바 안개](https://www.city.kameoka.kyoto.jp/site/kankou/3553.html)

산지와 분지의 표고·정사사진은 일본 국토지리원 지리원 타일을 가공했습니다. 안개는 고도에 따라 달라지는 48개 층으로 만들고 각 층에서 동남동 방향 빛의 투과량을 계산했습니다. 배포본에 표고 및 영상 자산, 브라우저가 읽을 안개 자료가 들어 있습니다. 자료 생성기는 `basin-survey.py`, `inversion-volume.py`, 지형과 조명은 `tanba.js`, 산문은 `tanba-gate.js`, 숲은 `tanba-woods.js`에 있습니다. [가공한 국토지리원 타일](https://maps.gsi.go.jp/development/ichiran.html)

`python tanba-audio.py`는 함께 제공한 전편 음원에 고개의 바람, 타이어와 새 소리를 이어 현재 영상용 WAV와 브라우저용 AAC를 생성합니다.

산문을 지난 뒤에는 카메라가 비탈 옆으로 돌아 아래쪽 두 전각과 분지의 운해를 한 화면에 담습니다. 두 전각의 지붕 아래에는 서로 다른 높이의 석축과 돌계단이 이어집니다.

## 물길이 깎은 책바위

24분 16초부터 가메오카 분지에서 내려와 호즈강의 굽이를 따라갑니다. 교토부 현장 사진 속 책바위(書物岩)의 얇게 갈라진 처트층, 물때가 남은 암벽, 우카이 인도교와 길쭉한 목선을 참고했습니다. 표고와 강폭은 일본 국토지리원 자료에서 얻었습니다. 길의 위치, 바위와 다리 사이 거리, 여울과 수위, 뱃길은 장면에 맞게 재구성했습니다. [교토부의 호즈협 현장 기록](https://www.pref.kyoto.jp/shizen-koen/hoz.html) · [공식 뱃길도](https://www.hozugawakudari.jp/about/coursemap) · [국토지리원 타일](https://maps.gsi.go.jp/development/ichiran.html)

지형과 장면 배치는 `hozugawa.js`, 지층은 `hozu-chert.js`, 물과 배는 `hozu-water.js`, `hozu-boat.js`에서 다룹니다. `hozu-current.json`에는 하천 중심선과 양쪽 물가까지의 거리가 담겨 있습니다. `python hozu-audio.py`는 이전 음원에 계류와 노 젓는 소리를 잇습니다.

## 로쿠초 고개와 나한상 비탈

오치아이와 로쿠초, 오타기 일대의 GSI 지형과 정사사진을 가공했습니다. 실제 지형 순서를 따라 수평거리와 고도차를 압축한 창작 경로입니다. 일본 국토지리원 https://maps.gsi.go.jp/development/ichiran.html · 교토 트레일 https://plus.kyoto.travel/entry/trail_nishiyama01 · 오타기넨부쓰지 https://www.otagiji.com/ . 나한상 여섯 조각과 절집은 자체 제작했습니다. 새 장의 사운드를 다시 생성할 때는 python ridge-audio.py 를 실행하세요.

// 공통 내비게이션 · 검색 · 푸터 · 사이드 광고 자리 (전 페이지 공용)
// 그룹·도구 데이터는 index.html 카드와 동일하며 window.TOOLBOX 로 노출됨
(function () {
  var GROUPS = [{"label":"계산·생활","icon":"🧮","items":[["salary.html","연봉 실수령액","2026년 4대보험·소득세 반영, 세후 월급 계산",""],["severance.html","퇴직금 계산기","입사·퇴사일과 최근 급여로 예상 퇴직금",""],["loan.html","대출 이자 계산기","원리금균등·원금균등·만기일시 비교와 상환표",""],["vat.html","부가세 계산기","공급가액·부가세·합계 어느 쪽이든 입력",""],["age.html","만 나이 계산기","만 나이·연 나이·세는 나이와 다음 생일 D-day",""],["dday.html","D-day·날짜 계산기","남은 날짜 세기, 날짜 더하기·빼기",""],["lunar.html","양력 음력 변환기","양력↔음력, 음력 생일 10년 표, 띠·간지",""],["charcount.html","글자수 세기","공백 포함·제외, 바이트, 원고지 매수까지",""],["spell-check.html","맞춤법 검사기","띄어쓰기·오타·되/돼·외래어 표기 찾아 고치기",""],["image-compress.html","이미지 용량 줄이기","업로드 없이 내 기기에서 압축·리사이즈·변환",""],["bg-remove.html","배경 제거","단색 배경을 지워 투명 PNG로, 업로드 없이",""],["qrcode.html","QR코드 만들기","URL·텍스트·와이파이 QR을 PNG로",""],["myip.html","내 IP 주소 확인","공인 IP와 대략적 위치, 통신사, 접속 정보",""],["ipgeo.html","IP 주소 확인·조회","IP 주소로 국가·도시·통신사 확인, 내 IP 넣기",""],["unit.html","단위 변환기","평↔㎡, cm↔inch, kg↔lb, 온도·속도 환산",""],["shoe-size.html","신발 사이즈 변환","mm ↔ US·UK·EU, 남성·여성 사이즈표",""],["pyeong.html","평수 계산기","평 ↔ ㎡ 변환, 가로×세로 평수 계산",""],["exchange.html","환율 계산기","ECB 고시 환율로 달러·엔·유로·위안 환산",""],["rent.html","전월세·중개수수료","전세↔월세 전환액과 복비 상한",""],["lotto.html","로또 번호 생성기","고정·제외 번호 지정, 최대 10게임",""],["password.html","비밀번호 생성기","안전한 무작위 비밀번호, 강도 표시",""],["percent.html","퍼센트 계산기","몇 %인지, N%는 얼마, 증감률",""],["discount.html","할인율 계산기","할인가·할인율·정가 역산, 쿠폰 중복 할인",""],["pdf-merge.html","PDF 합치기","여러 PDF를 순서대로 하나로, 업로드 없이",""],["pdf-split.html","PDF 분할하기","페이지 범위 추출, 낱장·N쪽씩 나누기",""],["image-to-pdf.html","이미지 PDF 변환","사진·스캔 여러 장을 A4 PDF 한 파일로",""],["pdf-to-jpg.html","PDF JPG 변환","PDF 페이지를 JPG·PNG 이미지로 저장",""],["discharge.html","전역일 계산기","입대일·군종으로 전역 D-day, 복무율, 진급일",""],["military-savings.html","군적금 계산기","장병내일준비적금 매칭·이자 합친 수령액",""],["soldier-pay.html","병사 월급 계산기","2026 계급별 월급, 입대일로 전역까지 총액",""],["thumbnail.html","썸네일 만들기","유튜브·블로그 썸네일 제목 글자, 외곽선·그림자",""],["stamp.html","도장 만들기","이름으로 원형·사각 도장 이미지, 투명 PNG",""],["sign.html","사인 만들기","손글씨 폰트나 직접 그려서 서명 이미지",""],["calculator.html","온라인 계산기","사칙연산·괄호·%, 키보드 입력과 계산 기록",""],["sci-calc.html","공학용 계산기","삼각함수·로그·제곱근·팩토리얼, DEG/RAD",""],["timer.html","온라인 타이머","분·초 맞추고 끝나면 소리·진동 알림",""],["stopwatch.html","온라인 스톱워치","100분의 1초, 랩 기록과 CSV 복사",""],["special-chars.html","특수문자 모음","하트·화살표·원 숫자, 누르면 바로 복사",""],["world-clock.html","세계시간·시차 계산","도시별 지금 시각과 회의 시간 맞추기",""],["time-calc.html","시간 계산기","시간 더하기·빼기, 두 시각 사이, 분↔시간",""],["qr-scan.html","QR코드 스캔","카메라·사진으로 QR 읽기, 열기 전 주소 확인",""],["emoji.html","이모지 모음","한글로 찾아 누르면 바로 복사",""],["metronome.html","메트로놈","BPM 40~240, 박자 강세·탭 템포",""],["average.html","평균·표준편차 계산기","평균·중앙값·표준편차·가중평균 한 번에",""],["barcode-scan.html","바코드 스캔","카메라·사진으로 상품 바코드 숫자 읽기",""],["pdf-compress.html","PDF 압축","업로드 없이 PDF 용량 줄이기, 3단계",""],["fraction.html","분수 계산기","분수 사칙연산·약분·대분수, 풀이 과정",""],["gif-maker.html","GIF 만들기","사진·짧은 영상으로 움짤, 업로드 없이",""],["mosaic.html","사진 모자이크","얼굴·번호판 모자이크·블러, 업로드 없이",""],["watermark.html","워터마크 넣기","사진에 글자·로고, 투명도·바둑판 반복",""],["keyboard-test.html","키보드 테스트","고장 키 찾기·동시 입력 수 확인",""],["color-code.html","색상 코드 변환","HEX·RGB·HSL·CMYK 변환, 명암 대비",""],["barcode.html","바코드 만들기","EAN-13·EAN-8·Code128, PNG 저장",""],["photo-merge.html","사진 합치기","가로·세로·격자로 한 장에, 업로드 없이",""],["screen-record.html","화면 녹화","설치 없이 브라우저로 화면·소리 녹화",""],["voice-recorder.html","음성 녹음기","브라우저로 바로 녹음·저장",""],["mic-test.html","마이크 테스트","소리 들어오는지·녹음해 들어 보기",""],["dead-pixel.html","불량화소 테스트","전체 화면 단색으로 데드픽셀 찾기",""],["alarm.html","온라인 알람시계","여러 알람·다시 알림, 설치 없이",""],["id-photo.html","증명사진 규격 맞추기","여권·반명함 크기로 자르기·인화용 한 장",""],["pdf-rotate.html","PDF 회전·페이지 정리","PDF 돌리기·페이지 삭제·순서",""],["image-resize.html","이미지 크기 조절","사진 픽셀 크기 바꾸기",""],["image-crop.html","이미지 자르기","사진 자르기·회전·뒤집기",""],["mouse-test.html","마우스 테스트","버튼·휠·더블클릭 오작동",""],["refresh-rate.html","모니터 주사율 테스트","내 모니터 Hz 측정",""],["gamepad-test.html","게임패드 테스트","패드 버튼·스틱·진동 확인",""],["palette.html","색 조합 팔레트","어울리는 색 조합 만들기",""],["cooking-unit.html","요리 계량 변환","컵·큰술·g 재료별 변환, 인분 늘리기",""],["prime-factor.html","소인수분해·소수 판별","지수 표기·약수 개수·나눗셈 풀이",""],["gcd-lcm.html","최대공약수·최소공배수","2~10개 수, 사다리·호제법·소인수분해 풀이",""],["quadratic.html","이차방정식 계산기","근의 공식 풀이·판별식·허근·그래프",""],["ratio.html","비례식·비율 계산기","a:b=c:x 빈칸, 비 간단히, 화면비",""],["area.html","넓이·부피 계산기","도형 넓이·부피 공식, ㎡·평·L 변환",""],["dutch-pay.html","더치페이 정산","N빵·1차2차 정산, 누가 누구에게 얼마",""],["korean-number.html","숫자 한글 변환","일금 원정·갖은자 금액 표기",""],["roman-numeral.html","로마 숫자 변환","숫자↔로마 숫자·날짜 표기",""],["ring-size.html","반지 호수 재기","반지 호수표·둘레 mm 변환",""],["paper-size.html","종이 규격표","A4 mm·px·inch 크기표",""],["triangle.html","삼각형 계산기","피타고라스·삼각형 풀기",""],["equation-system.html","연립방정식 계산기","미지수 2·3개 가감법 풀이",""],["matrix.html","행렬 계산기","역행렬·행렬식·곱셈",""],["permutation.html","순열·조합 계산기","nPr·nCr·중복조합 한 번에",""],["data-size.html","데이터 용량 변환","KB·MB·GB 1000·1024 변환",""],["aspect-ratio.html","화면 비율 계산기","16:9 해상도·인치 크기",""],["clothing-size.html","옷 사이즈 변환","한국·미국·유럽 옷 사이즈",""],["notepad.html","온라인 메모장","설치 없이 쓰는 자동 저장 메모",""],["fullscreen-clock.html","전체화면 시계","큰 숫자 탁상시계·어두운 화면",""],["screen-ruler.html","화면 자","카드로 맞추는 cm·인치 자",""],["checklist.html","체크리스트 만들기","준비물 목록 체크·인쇄",""],["heic-to-jpg.html","HEIC JPG 변환","아이폰 사진 JPG·PNG로",""],["kor-eng-typo.html","한영타 변환","dkssud → 안녕 오타 되돌리기",""],["webcam-test.html","웹캠 테스트","카메라 해상도·fps 확인",""],["speaker-test.html","스피커 테스트","좌우·주파수 소리 확인",""],["morse.html","모스 부호 변환","한글·영어 모스, 소리 재생",""],["calendar-print.html","달력 만들기·인쇄","월간·연간 A4 달력 인쇄",""],["base64.html","Base64 변환","글자·파일 Base64 인코딩·디코딩",""],["markdown-preview.html","마크다운 미리보기","쓰면서 결과 보기·HTML 복사",""],["regex-tester.html","정규식 테스트","일치 표시·그룹·바꾸기·예시식",""],["hash-generator.html","해시 생성기","SHA-256·MD5 값·체크섬 비교",""],["binary-text.html","문자 이진수 변환","글자↔2진수·16진수·유니코드",""],["lorem-ipsum.html","더미 텍스트 생성기","한글·영문 더미 글 글자수 맞춤",""],["number-base.html","진법 변환기","2·8·10·16진수, 계산 과정",""],["case-convert.html","영문 대소문자 변환","대문자·소문자·camelCase 한 번에",""],["url-encode.html","URL 인코딩·디코딩","%EC% 주소 한글로, EUC-KR",""],["px-rem.html","px rem 변환기","CSS px↔rem·em·pt 일괄 변환",""],["image-filter.html","사진 보정","밝기·대비·채도·필터 조절",""],["favicon-maker.html","파비콘 만들기","favicon.ico·PNG 세트 생성",""],["meme-maker.html","짤 만들기","사진에 큰 글자·자막 얹기",""],["color-picker.html","사진에서 색 뽑기","누른 곳 색 코드·대표 색",""],["svg-to-png.html","SVG PNG 변환","SVG를 원하는 크기 PNG로",""],["round-image.html","원형 프로필 사진 만들기","동그랗게 잘라 투명 PNG",""],["vcard-qr.html","명함 QR 만들기","찍으면 연락처 저장되는 QR",""],["pdf-page-number.html","PDF 쪽번호 넣기","위치·시작 번호·표지 제외",""],["certificate.html","상장 만들기","상장·감사장 A4 인쇄",""],["name-tag.html","이름표 만들기","명찰·책상 이름표 A4 인쇄",""],["business-days.html","영업일 계산기","주말·공휴일 빼고 영업일",""],["random-number.html","난수 생성기","범위·개수·중복 정해 뽑기",""]]},{"label":"돈·일","icon":"💼","items":[["parttime.html","알바 급여·주휴수당 계산기","2026 최저시급, 주휴·야간·연장수당 반영",""],["raise.html","연봉 인상률 계산기","인상률·실수령 변화, N년 뒤 연봉 전망",""],["annual-leave.html","연차 계산기","입사일 기준 올해 연차와 발생일",""],["leave-pay.html","연차수당 계산기","미사용 연차 1일 통상임금과 수당",""],["wage-convert.html","시급·월급·연봉 변환","하나만 넣으면 전부 환산",""],["unemployment.html","실업급여 계산기","2026 상·하한 반영, 지급일수와 총액",""],["freelancer-tax.html","3.3% 프리랜서 세금","원천징수 후 실수령, 세전 역산",""],["margin.html","마진율 계산기","원가·판매가·마진율, 마크업 차이",""],["platform-fee.html","카드·배달앱 수수료","수수료 빼고 실제 정산금",""],["breakeven.html","손익분기점 계산기","고정비·개당 이익으로 본전 판매량과 목표 판매량",""],["roas.html","ROAS 계산기","광고수익률·ROI·CPA, 손익분기 ROAS",""],["cac-ltv.html","CAC·LTV 계산기","고객획득비용·생애가치, LTV/CAC 비율",""],["worktime.html","근무시간·야근 계산기","출퇴근 시간으로 연장·야간 가산수당",""],["utm.html","UTM 생성기","캠페인 추적 URL, 네이버·구글·카카오 프리셋",""],["avgprice.html","평단가 계산기","나눠 산 주식·코인의 평균 단가와 수익률",""],["avgdown.html","물타기 계산기","추가 매수 후 평단, 목표 평단까지 필요 수량",""],["compound.html","복리·적금 계산기","매달 적립 시 만기 금액과 세후 이자",""],["youth-savings.html","청년미래적금 계산기","월 납입액으로 3년 만기 수령액·정부기여금",""],["mortgage.html","주택담보대출 한도","2026 LTV·시가 한도·스트레스 DSR 반영 대출 가능액",""],["jeonse-loan.html","전세대출 이자","월 이자·총 이자, 전세 vs 월세 실질 부담 비교",""],["car-loan.html","자동차 할부","월 납입금·총 이자, 잔가유예·취득세 포함 비용",""],["car-tax.html","자동차세 계산기","배기량·차령으로 연세액과 연납 할인",""],["career.html","경력 계산기","입사일·퇴사일로 근무기간, 여러 회사 합산",""],["installment.html","카드 할부 수수료 계산기","개월·수수료율로 달마다 낼 돈과 총 수수료",""],["prepayment-fee.html","중도상환수수료 계산기","대출 일찍 갚을 때 수수료, 3년 지나면 0원",""],["fuel-economy.html","연비·주유비 계산기","연비·주유비·1인당 기름값",""],["estimate.html","견적서 만들기","부가세 자동 견적서 양식",""],["dividend.html","배당금 계산기","세후 배당·배당수익률·목표 월배당",""],["receipt.html","간이영수증·거래명세서","영수증·명세서 양식 인쇄",""],["stock-return.html","주식 수익률 계산기","수수료·세금 뺀 실제 손익",""],["shift-schedule.html","근무표 만들기","교대 근무표 달력·인쇄",""],["subscription-cost.html","구독료 계산기","매달 나가는 구독 합계",""],["business-card.html","명함 만들기","틀 4종, A4 10장 인쇄·PNG",""],["exchange-fee.html","환전 우대율 계산기","우대 환율·환전 수수료 계산",""],["event-price.html","1+1·2+1 행사 계산기","덤 행사 실제 할인율·개당 가격",""],["rule-of-72.html","72의 법칙 계산기","원금 두 배 기간·필요 수익률",""],["inflation-calc.html","물가 상승 계산기","화폐가치·그때 돈 지금 얼마",""],["cagr.html","연평균 수익률 계산기","CAGR·연도별 성장률",""],["tip-calc.html","팁 계산기","팁 %별 총액·1인당·원화",""],["profit-split.html","수익 배분 계산기","지분·투자금·기여도로 나누기",""],["sales-target.html","매출 목표 나누기","하루 목표·필요 손님 수",""],["unit-price.html","단위가격 비교","100g·100ml당 가격 비교",""],["freelance-rate.html","프리랜서 단가 계산기","월 수입으로 시급·일당·견적",""],["time-tracker.html","업무 시간 기록기","일별 시간 기록·CSV 저장",""]]},{"label":"가족·건강","icon":"👨‍👩‍👧","items":[["pregnancy.html","출산예정일·임신 주수","마지막 생리일로 예정일, 현재 주수, 검사 시기",""],["ovulation.html","배란일·가임기","3개월치 배란일과 가임기, 다음 생리 예정일",""],["baby-age.html","아기 개월수·백일·돌","생후 며칠·개월수, 백일·돌 날짜",""],["pet-age.html","강아지·고양이 나이","반려동물 나이를 사람 나이로 환산",""],["onerm.html","1RM 계산기","중량×횟수로 최대 중량, 훈련 % 표",""],["big3.html","3대 측정 계산기","스쿼트·벤치·데드 합계와 체중 대비 배수",""],["macros.html","칼로리·단백질 계산기","목표별 하루 칼로리와 탄단지 권장량",""],["height-predict.html","아이 예상키 계산기","부모 키·지금 키로 예상키와 성장도표 백분위",""],["bmi.html","BMI 계산기","키·몸무게·둘레로 체지방률 추정",""],["body-fat.html","체지방률 계산기","허리·목둘레로 체지방률·체지방량·제지방량",""],["pace.html","러닝 페이스 계산기","페이스↔완주 시간, 거리별 예상 기록",""],["lineup.html","축구 라인업 & 전술판","포메이션 고르고 선수 배치, 이미지·링크로 팀원에게 공유",""],["sleep-calc.html","수면 계산기","90분 주기로 잘 시각·일어날 시각",""],["eye-chart.html","시력검사표","카드로 화면 맞춘 시력 테스트",""],["breathing.html","호흡 타이머","4-7-8·박스 호흡 따라 하기",""],["caffeine.html","카페인 계산기","하루 섭취량·반감기 계산",""],["quit-smoking.html","금연 계산기","금연 날짜·아낀 돈·몸 변화",""],["eye-rest.html","눈 휴식 타이머","20-20-20 눈 쉬기 알림",""],["interval-timer.html","인터벌 타이머","타바타·HIIT 운동 타이머",""],["calorie-burn.html","운동 칼로리 계산기","운동별 소모 칼로리 계산",""],["water-intake.html","하루 물 섭취량","나이별 하루 물 몇 컵",""],["pet-food.html","반려동물 사료량 계산기","강아지·고양이 하루 사료 g",""],["bmr.html","기초대사량 계산기","기초대사량·하루 소모 열량",""],["sticker-chart.html","칭찬 스티커판","아이 칭찬스티커 붙이고 인쇄",""],["walking-steps.html","걸음 수 환산기","만보 거리·시간·칼로리",""],["baby-formula.html","분유량 계산기","개월수·체중별 분유 양",""],["water-check.html","물 마시기 체크","한 컵씩 기록·물 마시기 알림",""],["pulse-measure.html","맥박 재기","탭으로 맥박 수 측정·기록",""],["tooth-timer.html","양치 타이머","2분 구역별 칫솔질 안내",""],["waist-hip.html","허리 엉덩이 비율","WHR 복부비만 확인",""],["heart-rate-zone.html","심박수 존 계산기","운동 목표 심박수 구간",""],["weight-log.html","체중 기록 그래프","몸무게 기록·변화 그래프",""]]},{"label":"공부·어학","icon":"📚","items":[["gpa.html","학점 계산기","4.5·4.3·100점 환산, 누적 평점","학생"],["school-grade.html","내신 등급 계산기","석차·점수로 9등급·5등급","학생"],["pomodoro.html","뽀모도로 타이머","25분 집중 5분 휴식, 알림음","학생"],["ipa.html","IPA 발음 변환","단어의 발음기호와 참고용 한글 표기를 함께","영어"],["sentence.html","문장 구조 분석","품사를 색으로 구분하고 주어·동사를 표시","영어"],["level-test.html","영어 레벨 테스트","기초부터 실무 어휘까지 20문제로 진단","영어"],["readability.html","지문 난이도 체커","붙여넣은 지문이 토익·수능 어느 수준인지 분석","영어"],["etymology.html","어원 분석기","접두사·어근·접미사로 쪼개서 뜻을 유추","영어"],["irregular-verbs.html","불규칙동사 표·퀴즈","75개 변화표 검색과 과거형·과거분사 입력 퀴즈","영어"],["cloze.html","빈칸 문제 생성기","지문의 핵심 단어를 빈칸으로 바꿔 바로 풀고 채점","영어"],["spelling-quiz.html","스펠링 퀴즈","내 단어 목록으로 듣고 철자 입력하는 시험","영어"],["memory-speed.html","영단어 암기 속도 측정기","10단어 외우는 시간으로 분당 암기 단어 수 확인","영어"],["teps-mock.html","텝스 모의고사","어휘·문법·독해 95문항 3회분, 영역별 정답률","영어"],["furigana.html","후리가나 표시기","문장을 붙여넣으면 한자 위에 읽는 법을 자동으로","일본어"],["jp-verb.html","동사 활용표","동사 하나로 ます·て·た·ない·가능·수동·사역형까지","일본어"],["kana-quiz.html","가나 퀴즈","히라가나·가타카나를 행별로 골라 퀴즈로 암기","일본어"],["jlpt-test.html","JLPT 레벨 테스트","N5부터 N1까지, 단어 20개로 보는 내 수준","일본어"],["pinyin.html","병음 변환기","한자를 입력하면 글자마다 병음과 성조를 색으로 표시","중국어"],["hanja.html","한자 음훈 조회","한자를 입력하면 훈(뜻)과 음을 바로, 2만여 자 수록","중국어"],["chinese-convert.html","간체↔번체 변환","간체자와 번체자를 서로 변환, 대만·홍콩 표기 지원","중국어"],["tone-drill.html","성조 훈련","같은 음절의 1~4성을 듣고 비교하고 퀴즈로 구분","중국어"],["hsk-test.html","HSK 레벨 테스트","단어 20개로 알아보는 내 중국어 어휘 수준","중국어"],["tts.html","발음 듣기","영어·일본어·중국어 문장을 원어민 음성으로, 속도 조절 가능","어학 공통"],["dictation.html","받아쓰기 연습","문장을 듣고 받아쓰면 틀린 부분을 바로 표시","어학 공통"],["wordlist.html","단어장 추출기","지문에서 자주 나온 단어를 뽑아 단어장 CSV로","어학 공통"],["stroke-order.html","한자 획순","한자·간지 쓰는 순서를 애니메이션으로","어학 공통"],["romanize.html","이름 로마자 변환","여권 영문 이름을 표기법대로, 성씨 관용 표기 포함","어학 공통"],["driving-test.html","운전면허 필기 모의고사","필기시험 문장형 문제 풀고 점수·합격 여부","자격 시험"],["computer-skills-2.html","컴활 2급 필기 모의고사","40문항 40분 실전, 과목별 점수·합격 판정","자격 시험"],["accounting-1.html","전산회계 1급 이론 모의고사","회계원리·원가·부가세 15문항, 이론 점수","자격 시험"],["computer-skills-1.html","컴활 1급 필기 모의고사","60문항 60분 실전, 과목별 점수·합격 판정","자격 시험"],["accounting-2.html","전산회계 2급 이론 모의고사","회계원리 15문항, 이론 점수·필요 실무 점수","자격 시험"],["word-processor.html","워드프로세서 필기 모의고사","60문항 60분 실전, 과목별 점수·합격 판정","자격 시험"],["info-engineer.html","정보처리기사 필기 모의고사","2027 기준 4과목 80문항, 과목별 점수·과락","자격 시험"],["social-survey-2.html","사회조사분석사 2급 필기 모의고사","2027 기준 80문항 2시간, 과목별 점수·과락","자격 시험"],["civil9-english.html","9급 공무원 영어 모의고사","국가직·지방직 20문항 꼴 3회분, 영역별 정답률·해설","자격 시험"],["transfer-skku.html","성균관대 편입영어 모의고사","출제 유형대로 90분 실전, 영역별 정답률·해설","편입"],["transfer-sookmyung.html","숙명여대 편입영어 모의고사","33문항 60분, 빈칸 어법·짧은 지문 세트 7개","편입"],["transfer-sejong.html","세종대 편입영어 모의고사","60문항 100분, 파트별 배점·오답 감점 채점","편입"],["transfer-cau.html","중앙대 편입영어 모의고사","40문항 60분, 대화·문법 ④·단락 빈칸까지 같은 꼴","편입"],["transfer-gachon.html","가천대 편입영어 모의고사","40문항 60분, 번호별 배점으로 100점 채점","편입"],["transfer-konkuk.html","건국대 편입영어 모의고사","40문항 60분, 빈칸 15문항·문맥 어휘까지 같은 꼴","편입"],["transfer-kyonggi.html","경기대 편입영어 모의고사","40문항 60분, 대화·문장·어법 빈칸 10문항씩","편입"],["transfer-khu.html","경희대 편입영어 모의고사","40문항 90분, 독해 25문항·문항별 배점","편입"],["transfer-sogang.html","서강대 편입영어 모의고사","30문항 60분, 배열·단락형 문법·재진술까지","편입"],["transfer-dankook.html","단국대 편입영어 모의고사","죽전 인문 40문항 60분, 독해 20문항","편입"],["transfer-ajou.html","아주대 편입영어 모의고사","50문항 90분, 네 문단 장문 지문 8세트","편입"],["transfer-duksung.html","덕성여대 편입영어 모의고사","33문항 50분, 대문자 동의어·독해 17문항","편입"],["transfer-ssu.html","숭실대 편입영어 모의고사","50문항 90분, 독해 지문 세트 40문항","편입"],["transfer-inha.html","인하대 편입영어 모의고사","40문항 80분, 70점 만점·문장 넣기·순서까지","편입"],["transfer-hufs.html","한국외대 편입영어 모의고사","50문항 60분, 문맥상 뜻·바꿔 쓰기·독해 12세트","편입"],["transfer-kw.html","광운대 편입영어 모의고사","40문항 60분, 공통 빈칸·문법 11문항","편입"],["transfer-mju.html","명지대 편입영어 모의고사","2027 꼴 25문항 60분, 동의어·문법·독해","편입"],["transfer-tukorea.html","한국공학대 편입영어 모의고사","40문항 60분, 문법 8·논리 빈칸 9문항","편입"],["transfer-kau.html","한국항공대 편입영어 모의고사","인문 30문항 60분, TOEFL 형식 독해","편입"],["transfer-swu.html","서울여대 편입영어 모의고사","40문항 70분, 어휘·문법 10문항씩","편입"],["transfer-hongik.html","홍익대 편입영어 모의고사","40문항 70분, 고난도 어휘·긴 지문 세트","편입"],["transfer-uos.html","서울시립대 편입영어 모의고사","30문항 60분, 독해 지문 세트 12개","편입"],["transfer-police.html","경찰대 편입영어 모의고사","편입 1차 영어 40문항, 수능형 독해","편입"],["transfer-catholic.html","가톨릭대 편입영어 모의고사","40문항 90분, 논리 빈칸 10문항","편입"],["transfer-hanyang.html","한양대 편입영어 모의고사","서울 인문 40문항 70분, 독해 31문항","편입"],["transfer-ewha.html","이화여대 편입영어 모의고사","50문항 100분, 낱말 상자 20개 고르기까지","편입"],["transfer-dongguk.html","동국대 편입영어 모의고사","인문 40문항 70분, 문맥상 맞지 않는 낱말까지","편입"],["chosung-quiz.html","초성퀴즈","초성 보고 단어 맞히기, 문제 만들어 공유",""],["manuscript-paper.html","원고지 작성기","원고지 규칙대로 옮겨 쓰기·인쇄",""],["periodic-table.html","주기율표","원소 118개 찾기·외우기 퀴즈",""],["times-table.html","구구단 연습","구구단표·문제 풀기·19단까지",""],["spelling-kr.html","맞춤법 퀴즈","되/돼·안/않 헷갈리는 맞춤법 문제",""],["idiom-quiz.html","사자성어·속담 퀴즈","뜻 맞히기·속담 빈칸 채우기",""],["capital-quiz.html","나라 수도 퀴즈","세계 154개국 수도 맞히기",""],["hanja-quiz.html","한자 급수 퀴즈","8급~6급 한자 음훈 맞히기",""],["english-number.html","영어 숫자 읽기","서수·연도·큰 수 영어로",""],["flashcard.html","낱말 카드 만들기","플래시카드로 단어 외우기",""],["timetable.html","시간표 만들기","과목 색칠·인쇄·이미지 저장",""],["math-worksheet.html","연산 문제지","수학 학습지·답지 인쇄",""],["study-plan.html","공부 계획표","시험까지 하루 분량 나누기",""],["handwriting-sheet.html","따라쓰기 연습지","한글·알파벳 흐린 글씨 인쇄",""],["flag-quiz.html","국기 퀴즈","세계 국기 보고 나라 맞히기",""],["clock-reading.html","시계 보기 연습","바늘 시계 읽기·맞추기",""],["degree-radian.html","각도 라디안 변환","도↔라디안·π분수·단위원",""],["fraction-decimal.html","분수 소수 변환기","순환소수·퍼센트·풀이",""],["reading-speed.html","읽기 속도 테스트","분당 글자 수와 이해도",""]]},{"label":"퍼즐·게임","icon":"🎮","items":[["game2048.html","2048 게임","타일 합쳐 2048 만들기, 점수 랭킹 등록",""],["nonogram.html","네모로직 (노노그램)","5×5부터 25×25까지, 도달 레벨 랭킹",""],["minesweeper.html","지뢰찾기","초급·중급·고급, 깃발 모드와 최고 기록",""],["water-sort.html","물 붓기 퍼즐","색깔 물을 병에 옮겨 정리, 레벨 랭킹",""],["block-fill.html","블록 채우기","조각 놓고 줄 지우기, 시간 제한 없는 점수 랭킹",""],["order.html","숫자 순서 누르기","1~30을 순서대로 빨리! 이번 주·전체 랭킹 도전",""],["color-find.html","틀린 색 찾기","살짝 다른 색 한 칸 찾기, 60초 단계 랭킹",""],["math-speed.html","암산 스피드","60초 사칙연산, 정답 수 랭킹",""],["vocab-quiz.html","영단어 스피드 퀴즈","뜻 맞히기 60초, 중등·고등·토익 급별 랭킹",""],["typing.html","타자 속도 테스트","한글·영문 분당 타수와 정확도",""],["phone-typing.html","핸드폰 타자연습","휴대폰 자판으로 엄지 타자 속도·정확도",""],["sens.html","마우스 감도 변환기","발로란트·CS2·오버워치·에이펙스 감도 변환, eDPI·cm/360",""],["sudoku.html","스도쿠","4단계 난이도, 메모·힌트·자동 저장",""],["gomoku.html","오목","컴퓨터 3단계·둘이서, 무르기",""],["word-chain.html","끝말잇기","컴퓨터와 한판, 두음법칙·제한 시간",""],["tic-tac-toe.html","틱택토","컴퓨터·2인 대전, 난이도 3단계",""],["number-baseball.html","숫자야구","숫자 3~4자리 맞히기, 최고 기록",""],["bingo.html","빙고 만들기","빙고판 만들어 체크·인쇄",""],["maze.html","미로 찾기","크기별 미로 만들기·풀기·인쇄",""],["solitaire.html","솔리테어","카드 정리 게임, 1장·3장 넘기기",""],["chess.html","체스","컴퓨터·2인 대전, 난이도 3단계",""],["snake.html","뱀 게임","방향키·스와이프 뱀게임",""],["sliding-puzzle.html","숫자 슬라이드 퍼즐","3×3~5×5 숫자퍼즐",""],["brick-breaker.html","벽돌깨기","스테이지 벽돌깨기 게임",""],["hanoi.html","하노이의 탑","원판 3~8개·자동 풀이",""],["four-in-row.html","사목 게임","4목 컴퓨터·2인 대전",""],["jigsaw.html","직소 퍼즐","내 사진으로 직소퍼즐",""],["word-search.html","낱말 찾기","주제별 낱말 찾기 퍼즐·인쇄",""],["hangman.html","행맨","영어 단어 맞히기 게임",""],["yut.html","윷놀이","2~4팀 윷놀이 말판·규칙",""],["rps.html","가위바위보","컴퓨터 대결·여럿이 정하기",""],["crossword.html","가로세로 낱말 퍼즐","주제별 십자말풀이·인쇄",""],["whack-mole.html","두더지 잡기","30초 두더지게임·최고 기록",""],["dots-boxes.html","점 잇기 땅따먹기","선 긋고 상자 차지하기",""],["reversi.html","돌 뒤집기","리버시 컴퓨터·2인 대전",""],["memory-card.html","카드 짝 맞추기","같은 그림 찾기 3단계",""]]},{"label":"두뇌·감각 훈련","icon":"🧠","items":[["reaction.html","반응속도 테스트","초록색이 되면 클릭, 5회 평균 ms와 등급",""],["cps-test.html","CPS 테스트","마우스 클릭 속도, 초당 클릭 수 측정",""],["aim-test.html","에임 테스트","과녁 누르기로 정확도·반응 시간 측정",""],["digit-span.html","숫자 외우기","숫자가 사라지면 순서대로 입력, 최대 자릿수 랭킹",""],["periph.html","주변시 숫자 읽기","가운데 보며 가장자리 숫자 읽기, 시야 훈련",""],["mot.html","점 추적 (MOT)","움직이는 점 여러 개 동시에 따라가기",""],["reverse.html","반대로 누르기","파랑은 그대로·빨강은 반대로, 선택 반응 60초",""],["gonogo.html","참기 게임 (Go/No-Go)","초록은 누르고 빨강은 참기, 충동 억제",""],["white-noise.html","백색소음","백색·빗소리·파도 섞어 듣기, 꺼짐 타이머",""],["color-vision.html","색각 간이 테스트","점 그림 숫자 읽기, 참고용",""],["pitch-test.html","음감 테스트","절대음감·음 맞히기 테스트",""],["visual-memory.html","칸 기억하기","격자 칸 시각 기억력 테스트",""],["hearing-test.html","청력 테스트","가청 주파수·좌우 귀 확인",""],["stroop.html","스트룹 테스트","글자 색 맞히기 주의력",""],["n-back.html","N-back 훈련","엔백 작업 기억 게임",""],["time-sense.html","시간 감각 테스트","10초 맞추기 게임",""],["dot-count.html","점 개수 어림 테스트","잠깐 본 점 개수 맞히기",""],["digit-search.html","숨은 숫자 찾기","닮은 숫자 속 하나 찾기",""],["number-sequence.html","수열 퀴즈","규칙 찾아 다음 숫자",""]]},{"label":"테스트·재미","icon":"🎉","items":[["ladder.html","사다리타기","이름 클릭하면 길 따라가는 온라인 사다리",""],["team.html","팀 나누기","이름 넣고 팀 수 정하면 랜덤 편성",""],["random-pick.html","랜덤 뽑기·제비뽑기","메뉴·발표 순서·당첨자 무작위 추첨",""],["kakao-analyzer.html","카카오톡 대화 분석기","말수·답장속도·자주 쓴 단어, 업로드 없이 분석",""],["quote-card.html","감성 문구 카드","문장 넣으면 인스타 감성 이미지로",""],["ascii-art.html","아스키 아트 생성기","글자를 큰 문자로, 사진을 문자 그림으로",""],["iq-test.html","IQ 테스트","수리·언어·논리·공간 25문항 15분, 추정 IQ와 영역별 강점",""],["mbti-test.html","간이 MBTI 테스트","무료 MBTI 간단 테스트, 20문항 (참고용)",""],["worldcup.html","이상형 월드컵","항목 넣으면 토너먼트 자동 생성, 공유 링크",""],["balance-game.html","밸런스 게임 생성기","이거 vs 저거 질문 만들고 친구에게 공유",""],["fortune.html","사주 보기 & 오늘의 운세·궁합","만세력 기준 사주팔자·오행·일간 풀이, 일진 운세와 사주 궁합",""],["stress-test.html","스트레스 지수 테스트","15문항으로 요즘 나의 스트레스 점검 (참고용)",""],["dice.html","주사위·동전 던지기","주사위 1~6개 굴리기와 동전 앞뒤",""],["roulette.html","돌림판 룰렛","항목 적고 돌리기, 가중치·결과 빼기",""],["zodiac-sign.html","별자리 찾기","생일로 12별자리와 성격 풀이(재미용)",""],["tarot.html","타로 카드","메이저 아르카나 22장 1장·3장 뽑기(재미용)",""],["name-match.html","이름 궁합","두 이름 획수로 궁합 퍼센트(재미용)",""],["attachment-test.html","애착유형 테스트","20문항으로 안정·불안·회피·혼란(참고용)",""],["enneagram.html","에니어그램 간이 테스트","9가지 유형·날개, 참고용",""],["birth-flower.html","탄생석·탄생화","월별 탄생석·탄생화와 의미",""],["chinese-zodiac.html","띠 계산기","태어난 해로 띠·간지·띠별 나이",""],["nickname.html","닉네임 생성기","귀여운·멋진·영어 닉네임 추천",""],["pixel-art.html","도트 그림판","픽셀아트·도트 그림 그리기",""],["fancy-text.html","글씨체 변환","영어 꾸밈 글씨·한글 기호 복사",""],["kaomoji.html","카오모지 모음","감정별 얼굴 이모티콘 복사",""],["seat-pick.html","자리 배치 뽑기","교실 자리 랜덤 배치·인쇄",""],["question-pick.html","질문 카드 뽑기","대화 주제 랜덤 질문 카드",""],["burnout-test.html","번아웃 테스트","15문항 번아웃 간이 점검",""],["nonsense-quiz.html","넌센스 퀴즈","아재개그·수수께끼 139문제",""],["bracket.html","대진표 만들기","토너먼트 대진표·부전승·인쇄",""],["scoreboard.html","점수판","두 팀 점수·세트·타이머",""],["wordcloud.html","워드클라우드 만들기","글에서 단어 구름·PNG 저장",""],["anniversary.html","기념일 계산기","사귄 날로 100일·1주년 날짜",""],["menu-pick.html","오늘 뭐 먹지","점심·저녁·배달 메뉴 추천",""],["ddi-match.html","띠 궁합","12띠 궁합표·삼합 풀이(재미용)",""],["pet-name.html","반려동물 이름 짓기","털색·분위기별 강아지 이름",""]]}];
  window.TOOLBOX = { groups: GROUPS };

  var CAT_ICON = {'계산·생활':'cat-life','돈·일':'cat-money','가족·건강':'cat-family','공부·어학':'cat-study','퍼즐·게임':'cat-game','두뇌·감각 훈련':'cat-brain','테스트·재미':'cat-fun'};

  var nav = document.getElementById('site-nav');
  if (!nav) return;
  var accent = nav.getAttribute('data-accent') || '#2b5fd9';
  var path = location.pathname.split('/').pop() || 'index.html';
  if (path === '') path = 'index.html';
  if (path.indexOf('.') < 0) path += '.html';   // /salary 처럼 확장자 없는 주소도 salary.html 로 취급
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  var css = ''
    + '#site-nav{--nav-accent:' + accent + ';width:calc(100% + 40px);margin:0 -20px 26px;background:#fff;border-bottom:1px solid rgba(0,0,0,.1);font-family:inherit;position:relative;z-index:60}'
    + '#site-nav *{box-sizing:border-box}'
    + '#site-nav .nb-in{max-width:1040px;margin:0 auto;padding:0 20px;height:54px;display:flex;align-items:center;gap:10px}'
    + '#site-nav .nb-logo{display:flex;align-items:center;gap:8px;text-decoration:none;color:rgba(0,0,0,.85);font-size:15px;font-weight:700;white-space:nowrap;margin-right:4px;flex:none}'
    + '#site-nav .nb-d{width:22px;height:22px;display:block;flex:none;margin:0 1px 0 3px}'
    + '#site-nav .nb-groups{display:flex;align-items:center;gap:0;flex:0 1 auto;min-width:0;white-space:nowrap}'
    + '#site-nav .nb-groups a,#site-nav .nb-groups button{font-family:inherit;font-size:13px;color:rgba(0,0,0,.66);text-decoration:none;padding:6px 7px;border-radius:3px;background:none;border:none;cursor:pointer;line-height:1.4;white-space:nowrap}'
    + '#site-nav .nb-groups a:hover,#site-nav .nb-groups button:hover{background:rgba(0,0,0,.06);color:rgba(0,0,0,.88)}'
    + '#site-nav .nav-group{position:relative}'
    + '#site-nav .nav-group>button{display:flex;align-items:center;gap:4px}'
    + '#site-nav .nav-group>button .caret{font-size:8px;opacity:.55}'
    + '#site-nav .nav-group.has-active>button{color:var(--nav-accent);font-weight:700}'
    + '#site-nav .nb-guide{flex:none}#site-nav .nb-guide.active{color:var(--nav-accent);font-weight:700}'
    + '#site-nav .nav-menu{display:none;position:absolute;top:100%;left:0;min-width:200px;max-height:70vh;overflow:auto;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:4px;box-shadow:0 8px 22px rgba(0,0,0,.1);padding:6px;z-index:70;flex-direction:column;gap:1px;margin-top:2px}'
    + '#site-nav .nav-menu::before{content:"";position:absolute;left:0;right:0;top:-8px;height:8px}'
    + '#site-nav .nav-menu a{display:block;white-space:nowrap;font-size:13px}'
    + '#site-nav .nav-menu .sub{font-size:11px;color:rgba(0,0,0,.45);padding:8px 9px 2px;font-weight:700}'
    + '#site-nav .nav-menu a.active{background:var(--nav-accent);color:#fff}'
    + '#site-nav .nav-group.open .nav-menu{display:flex}'
    + '@media (hover:hover){#site-nav .nav-group:hover .nav-menu{display:flex}}'
    + '#site-nav .nb-search{position:relative}'
    + '#site-nav .nb-search input{width:100%;padding:7px 12px 7px 32px;border:1px solid rgba(0,0,0,.14);border-radius:16px;font-size:13px;font-family:inherit;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2357534b%27 stroke-width=%272.2%27%3E%3Ccircle cx=%2711%27 cy=%2711%27 r=%277%27/%3E%3Cpath d=%27M20 20l-4-4%27/%3E%3C/svg%3E") 10px center/15px no-repeat;color:inherit}'
    + '#site-nav .nb-search input:focus{outline:none;border-color:var(--nav-accent)}'
    + '#site-nav .nb-results{display:none;position:absolute;top:100%;right:0;left:0;margin-top:4px;background:#fff;border:1px solid rgba(0,0,0,.12);border-radius:4px;box-shadow:0 8px 22px rgba(0,0,0,.1);padding:4px;z-index:80;max-height:60vh;overflow:auto}'
    + '#site-nav .nb-results.show{display:block}'
    + '#site-nav .nb-results a{display:block;padding:8px 10px;border-radius:3px;text-decoration:none;color:rgba(0,0,0,.85);font-size:13px}'
    + '#site-nav .nb-results a small{display:block;color:rgba(0,0,0,.5);font-size:11px;margin-top:1px}'
    + '#site-nav .nb-results a:hover,#site-nav .nb-results a.sel{background:rgba(0,0,0,.06)}'
    + '#site-nav .nb-results .none{padding:10px;font-size:12px;color:rgba(0,0,0,.5)}'
    + '#site-nav .nb-burger{display:none;margin-left:auto;width:40px;height:40px;border:none;background:none;cursor:pointer;flex-direction:column;justify-content:center;gap:5px;align-items:center;padding:0}'
    + '#site-nav .nb-burger i{display:block;width:22px;height:2px;background:rgba(0,0,0,.8);border-radius:2px}'
    + '#site-nav .nb-drawer{display:none;position:fixed;inset:54px 0 0 0;background:#f7faff;overflow:auto;padding:12px 16px 40px;z-index:65}'
    + '#site-nav.drawer-open .nb-drawer{display:block}'
    + '#site-nav .nb-drawer .nb-search{width:100%;margin:0 0 12px}'
    + '#site-nav .nb-drawer details{border:1px solid rgba(0,0,0,.1);border-radius:4px;background:#fff;margin-bottom:8px}'
    + '#site-nav .nb-drawer summary{padding:12px 14px;font-size:15px;font-weight:700;cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center}'
    + '#site-nav .nb-drawer summary::-webkit-details-marker{display:none}'
    + '#site-nav .nb-drawer summary small{font-weight:400;font-size:12px;color:rgba(0,0,0,.45)}'
    + '#site-nav .nb-drawer summary .dic{width:24px;height:24px;flex:none;margin-right:8px;vertical-align:-6px}'
    + '#site-nav .nb-drawer .dl{padding:0 8px 8px}'
    + '#site-nav .nb-drawer .dl a{display:block;padding:9px 8px;font-size:14px;color:rgba(0,0,0,.8);text-decoration:none;border-radius:3px}'
    + '#site-nav .nb-drawer .dl a.active{background:var(--nav-accent);color:#fff}'
    + '#site-nav .nb-drawer .dl .sub{font-size:11px;color:rgba(0,0,0,.45);padding:8px 8px 2px;font-weight:700}'
    + '#site-nav .nb-drawer .dl-foot{margin-top:14px;font-size:13px;display:flex;gap:14px;justify-content:center}'
    + '#site-nav .nb-drawer .dl-foot a{color:rgba(0,0,0,.55);text-decoration:none}'
    + '@media (max-width:1040px){#site-nav .nb-groups{display:none}#site-nav .nb-burger{display:flex}}'
    + 'body.nb-lock{overflow:hidden}'
    + '#site-footer-links{width:100%;max-width:680px;margin:40px auto 0;padding-top:16px;border-top:1px solid rgba(0,0,0,.12);font-size:12px;text-align:center;line-height:2}'
    + '#site-footer-links a{color:rgba(0,0,0,.5);text-decoration:none;margin:0 6px}'
    + '#site-footer-links a:hover{color:rgba(0,0,0,.85)}'
    + '#site-footer-links a.active{color:var(--nav-accent);font-weight:700}'
    + '#site-footer-links .rp-row{margin:0 0 12px}'
    + '#site-footer-links .rp-btn{height:32px;padding:0 14px;border:1px solid #e3e9f3;border-radius:16px;background:#ffffff;color:#5b6472;font-size:13px;font-family:inherit;line-height:30px;cursor:pointer}'
    + '#site-footer-links .rp-btn:hover{color:#151a23}'
    // 본문(main)은 680px 가운데 정렬이라 좌우 끝이 50%∓340px. 레일은 양쪽 모두 그 바깥 24px 자리.
    // 왼쪽 — 세로로 긴 광고 하나. 화면에 고정해 스크롤해도 계속 보인다.
    //        300px 를 쓰면 왼쪽 끝이 50%-664px 이라 창이 1345px 이상이어야 안 잘리므로,
    //        1100~1380px 구간만 160px 로 줄여 넣고 1380px 부터 오른쪽과 같은 300px 로 넓힌다.
    // 폭에 +8px 은 내부 스크롤바 자리. 이만큼 빼두지 않으면 스크롤바가 생길 때 광고 오른쪽이 잘린다.
    // right 도 8px 당겨 광고 자체는 본문에서 24px 떨어진 위치를 유지한다.
    + '#rail-l{display:none;position:fixed;top:80px;bottom:12px;right:calc(50% + 356px);width:168px}'
    + '@media (min-width:1100px){#rail-l{display:block}}'
    + '@media (min-width:1380px){#rail-l{width:308px}}'
    // 오른쪽 — 박스 광고(300×250) 먼저, 그 아래 관련 도구·가이드(아래 moveToRail).
    //          오른쪽 끝이 50%+664px 이라 스크롤바를 감안하면 창이 1380px 이상이어야 안 잘린다.
    + '#rail-r{display:none;position:fixed;top:80px;bottom:12px;left:calc(50% + 364px);width:308px}'
    + '@media (min-width:1380px){#rail-r{display:block}}'
    // 두 레일 모두 화면에 고정해 스크롤을 따라오게 한다. 다만 내용(오른쪽은 900px 안팎, 왼쪽은 광고 600px)이
    // 화면 높이를 넘을 수 있으므로 top/bottom 으로 높이를 화면에 맞추고 넘치는 만큼만 레일 안에서 스크롤한다.
    // 레일 끝까지 내려가면 페이지 스크롤로 이어지도록 overscroll-behavior 는 기본값(auto)을 둔다.
    + '#rail-l,#rail-r{overflow-y:auto;scrollbar-width:thin;scrollbar-color:#cbd2de transparent}'
    + '#rail-l::-webkit-scrollbar,#rail-r::-webkit-scrollbar{width:6px}'
    + '#rail-l::-webkit-scrollbar-thumb,#rail-r::-webkit-scrollbar-thumb{background:#cbd2de;border-radius:3px}'
    // 광고 자리는 스크롤바 자리를 뺀 폭(왼쪽 160/300, 오른쪽 300)으로 잡아, 직접 넣은 HTML 배너도 같은 폭이 되게 한다
    + '#rail-l .ad-slot,#rail-r .ad-slot{width:calc(100% - 8px)}'
    + '#rail-r .ad-slot{margin:0 0 20px}'
    // 레일 안은 광고·카드 모두 300px 로 폭을 맞춘다(상자 308px = 300 + 스크롤바 8)
    + '#rail-r .sibs,#rail-r .guides-rel,#rail-r .guide-tools{margin:0 0 18px}'
    + '#rail-r .sibs .chips{grid-template-columns:1fr;gap:6px}'
    + '#rail-r .guide-tools .grid{grid-template-columns:1fr}'
    + '#rail-r .guides-rel a .go,#rail-r .guide-tools a .go{display:none}'
    + '#rail-l .ad-slot{margin:0}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  // ---- 데스크톱 바 ----
  function groupMenu(g) {
    var h = '', lastSub = '';
    g.items.forEach(function (it) {
      if (it[3] && it[3] !== lastSub) { h += '<div class="sub">' + esc(it[3]) + '</div>'; lastSub = it[3]; }
      h += '<a href="/' + it[0].slice(0, -5) + '" role="menuitem"' + (it[0] === path ? ' class="active" aria-current="page"' : '') + '>' + esc(it[1]) + '</a>';
    });
    return h;
  }
  var bar = '<div class="nb-in"><a class="nb-logo" href="/"><img class="nb-d" src="/favicon.svg" width="22" height="22" alt=""><b>데일리 프리 툴박스</b></a><div class="nb-groups">';
  GROUPS.forEach(function (g) {
    var hasActive = g.items.some(function (it) { return it[0] === path; });
    var shortLabel = g.label.replace(' 훈련', '');   // 상단 바는 짧게, 드롭다운·드로어는 전체 이름
    bar += '<div class="nav-group' + (hasActive ? ' has-active' : '') + '"><button type="button" aria-haspopup="true" aria-expanded="false">' + esc(shortLabel) + ' <span class="caret">▼</span></button><div class="nav-menu" role="menu">' + groupMenu(g) + '</div></div>';
  });
  bar += '<a href="/guide/" class="nb-guide' + (location.pathname.indexOf('/guide/') === 0 ? ' active' : '') + '">📝 가이드</a></div><button class="nb-burger" type="button" aria-label="메뉴 열기" aria-expanded="false"><i></i><i></i><i></i></button></div>';
  // ---- 모바일 드로어 ----
  var drawer = '<div class="nb-drawer"><div class="nb-search"><input type="search" placeholder="도구 검색" aria-label="도구 검색" autocomplete="off"><div class="nb-results"></div></div>';
  GROUPS.forEach(function (g) {
    var hasActive = g.items.some(function (it) { return it[0] === path; });
    drawer += '<details' + (hasActive ? ' open' : '') + '><summary><img class="dic" src="/icons/' + CAT_ICON[g.label] + '.webp" width="24" height="24" alt="">' + esc(g.label) + ' <small>' + g.items.length + '개</small></summary><div class="dl">' + groupMenu(g) + '</div></details>';
  });
  drawer += '<div class="dl-foot"><a href="/">홈</a><a href="/guide/">생활 가이드</a><a href="/about.html">사이트 소개</a><a href="/privacy.html">개인정보처리방침</a></div></div>';
  nav.innerHTML = bar + drawer;

  // ---- 드롭다운 동작 ----
  var groups = nav.querySelectorAll('.nav-group');
  var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  function closeAll() { groups.forEach(function (o) { o.classList.remove('open'); o.querySelector('button').setAttribute('aria-expanded', 'false'); }); }
  groups.forEach(function (g) {
    var btn = g.querySelector('button'), t = null;
    btn.addEventListener('click', function (e) { e.stopPropagation(); var open = !g.classList.contains('open'); closeAll(); if (open) { g.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); } });
    if (!canHover) return;
    g.addEventListener('mouseenter', function () { if (t) { clearTimeout(t); t = null; } g.classList.add('open'); });
    g.addEventListener('mouseleave', function () { t = setTimeout(function () { g.classList.remove('open'); }, 150); });
  });
  document.addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeAll(); setDrawer(false); } });

  // ---- 햄버거 ----
  var burger = nav.querySelector('.nb-burger');
  function setDrawer(open) { nav.classList.toggle('drawer-open', open); document.body.classList.toggle('nb-lock', open); burger.setAttribute('aria-expanded', open ? 'true' : 'false'); if (open) { var i = nav.querySelector('.nb-drawer input'); if (i) setTimeout(function () { i.focus(); }, 50); } }
  burger.addEventListener('click', function (e) { e.stopPropagation(); setDrawer(!nav.classList.contains('drawer-open')); });

  // ---- 검색 (제목·설명 부분 일치, 초성 검색 지원) ----
  var ALL = []; GROUPS.forEach(function (g) { g.items.forEach(function (it) { ALL.push({ f: it[0], t: it[1], d: it[2], g: g.label }); }); });
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function cho(s) { var o = ''; for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); o += (c >= 0xAC00 && c <= 0xD7A3) ? CHO[Math.floor((c - 0xAC00) / 588)] : s[i]; } return o; }
  function isCho(q) { return /^[ㄱ-ㅎ]+$/.test(q); }
  function search(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var choQ = isCho(q);
    return ALL.map(function (x) {
      var t = x.t.toLowerCase(), d = x.d.toLowerCase(); var s = 0;
      if (choQ) { if (cho(x.t).indexOf(q) >= 0) s = 3; }
      else { if (t.indexOf(q) === 0) s = 5; else if (t.indexOf(q) >= 0) s = 4; else if (d.indexOf(q) >= 0) s = 2; else if (x.g.toLowerCase().indexOf(q) >= 0) s = 1; }
      return s ? { x: x, s: s } : null;
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 8).map(function (r) { return r.x; });
  }
  // 네비 안뿐 아니라 페이지 본문(홈 히어로 등)의 .nb-search 도 같은 로직으로 동작시킨다
  function bindSearchBoxes() {
  document.querySelectorAll('.nb-search').forEach(function (box) {
    if (box.getAttribute('data-nb-bound')) return;
    box.setAttribute('data-nb-bound', '1');
    var input = box.querySelector('input'), res = box.querySelector('.nb-results'), sel = -1;
    if (!input || !res) return;
    function render() {
      var list = search(input.value);
      if (!input.value.trim()) { res.classList.remove('show'); res.innerHTML = ''; return; }
      res.innerHTML = list.length ? list.map(function (x, i) { return '<a href="/' + x.f.slice(0, -5) + '" class="' + (i === sel ? 'sel' : '') + '">' + esc(x.t) + '<small>' + esc(x.g) + ' · ' + esc(x.d) + '</small></a>'; }).join('') : '<div class="none">검색 결과가 없어요</div>';
      res.classList.add('show');
    }
    input.addEventListener('input', function () { sel = -1; render(); });
    input.addEventListener('focus', render);
    input.addEventListener('keydown', function (e) {
      var links = res.querySelectorAll('a');
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(links.length - 1, sel + 1); render(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(-1, sel - 1); render(); }
      else if (e.key === 'Enter') { var l = links[sel >= 0 ? sel : 0]; if (l) location.href = l.getAttribute('href'); }
    });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) res.classList.remove('show'); });
    input.addEventListener('click', function (e) { e.stopPropagation(); });
  });
  }
  bindSearchBoxes();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindSearchBoxes);

  // ---- 푸터 링크 + 사이드 광고 자리 ----
  function addExtras() {
    if (!document.getElementById('site-footer-links')) {
      var box = document.createElement('div'); box.id = 'site-footer-links'; box.style.setProperty('--nav-accent', accent);
      var g = GROUPS.map(function (x) { return '<a href="/#' + encodeURIComponent(x.label) + '">' + esc(x.label) + '</a>'; }).join('');
      box.innerHTML = '<div>' + g + '</div><div><a href="/">홈</a><a href="/guide/"' + (location.pathname.indexOf('/guide/') === 0 ? ' class="active"' : '') + '>생활 가이드</a><a href="/about.html"' + (path === 'about.html' ? ' class="active"' : '') + '>사이트 소개</a><a href="/privacy.html"' + (path === 'privacy.html' ? ' class="active"' : '') + '>개인정보처리방침</a></div>';
      if (path !== 'ads-admin.html' && path !== 'admin.html') {   // 관리자에게 보내기(스펙 2026-11-27-dtb-admin-d1 2a): 처음 누를 때 /report.js 를 불러옴
        var rpRow = document.createElement('div'); rpRow.className = 'rp-row';
        var rpBtn = document.createElement('button'); rpBtn.type = 'button'; rpBtn.className = 'rp-btn'; rpBtn.textContent = '의견·오류 신고 보내기';
        rpBtn.addEventListener('click', function () {
          if (window.DTBReport) { window.DTBReport.open(); return; }
          if (rpBtn.disabled) return; rpBtn.disabled = true;
          var sc = document.createElement('script'); sc.src = '/report.js';
          sc.onload = function () { rpBtn.disabled = false; if (window.DTBReport) window.DTBReport.open(); };
          sc.onerror = function () { rpBtn.disabled = false; sc.remove(); };
          document.head.appendChild(sc);
        });
        rpRow.appendChild(rpBtn); box.insertBefore(rpRow, box.firstChild);
      }
      var main = document.querySelector('main');
      if (main && main.parentNode) main.parentNode.insertBefore(box, main.nextSibling); else document.body.appendChild(box);
    }
    if (!document.getElementById('rail-l') && path !== 'index.html' && path !== 'ads-admin.html') {
      var l = document.createElement('aside'); l.id = 'rail-l';
      l.innerHTML = '<div class="ad-slot" data-ad="side"></div>';          // 세로로 긴 160×600
      var r = document.createElement('aside'); r.id = 'rail-r';
      r.innerHTML = '<div class="ad-slot" data-ad="side-box"></div>';      // 상단 박스 300×250
      document.body.appendChild(l); document.body.appendChild(r);
      setupRail();
    }
  }

  // ---- 관련 도구·가이드를 오른쪽 레일로 (1380px 이상) ----
  // 폭이 300px 확보되는 1380px 부터만 옮긴다. 그보다 좁으면 오른쪽 레일 자체가 안 보이므로
  // 본문 원래 자리에 그대로 둔다. DOM 에서 옮기기만 하므로 내용이 중복되지 않는다.
  // .sibs/.guides-rel 은 도구 페이지, .guide-tools 는 가이드 글 페이지
  // ("이 글과 함께 쓰는 도구"·"같은 주제의 다른 글" 두 개라 문서 순서대로 모두 옮긴다).
  var RAIL_WIDE = 1380, RAIL_SEL = ['.sibs', '.guides-rel', '.guide-tools'], railMoved = [];

  function moveToRail() {
    var rail = document.getElementById('rail-r'); if (!rail || railMoved.length) return;
    RAIL_SEL.forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll('main ' + sel), function (el) {
        var mark = document.createComment('side-rail'); // 되돌릴 자리
        el.parentNode.insertBefore(mark, el);
        railMoved.push({ el: el, mark: mark });
        rail.appendChild(el);                           // 광고 아래에 순서대로
      });
    });
  }

  function restoreFromRail() {
    railMoved.forEach(function (m) {
      if (m.mark.parentNode) { m.mark.parentNode.insertBefore(m.el, m.mark); m.mark.parentNode.removeChild(m.mark); }
    });
    railMoved = [];
  }

  function syncRail() {
    var rail = document.getElementById('rail-r'); if (!rail) return;
    if (window.innerWidth >= RAIL_WIDE) moveToRail(); else restoreFromRail();
  }

  function setupRail() {
    syncRail();   // 레일 높이는 CSS(top/bottom)가 잡으므로 창 너비만 보면 된다
    var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(syncRail, 150); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addExtras); else addExtras();

  // 광고 로더 (설정은 ads-admin.html 에서, 전 페이지 자동 적용)
  if (path !== 'ads-admin.html') { var adsS = document.createElement('script'); adsS.src = '/ads.js'; adsS.defer = true; document.head.appendChild(adsS); }
})();

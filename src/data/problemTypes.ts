import type { ProblemTypeId } from "./examSchema";

export interface ProblemTypeGuide {
  id: ProblemTypeId;
  order: number;
  titleVi: string;
  titleEn: string;
  color: string;
  emoji: string;
  summaryVi: string;
  englishSignals: { phraseEn: string; meaningVi: string }[];
  threeStepsOnPaper: [string, string, string];
  commonTraps: string[];
  workedExample: {
    promptEn: string;
    promptVi: string;
    solutionStepsVi: string[];
    answerVi: string;
  };
  relatedQuestions: { examId: string; questionNumbers: number[] }[];
}

export const PROBLEM_TYPES: ProblemTypeGuide[] = [
  {
    id: "fast-calc",
    order: 1,
    titleVi: "Tính nhanh, bù tròn & phân phối",
    titleEn: "Mental Math, Rounding & Distributive Property",
    color: "blue",
    emoji: "⚡",
    summaryVi:
      "Nhóm bài toán tính toán thông minh bằng cách ghép cặp tròn chục/tròn trăm, đặt thừa số chung hoặc bù tròn các số gần 10, 100, 1000.",
    englishSignals: [
      { phraseEn: "Calculate", meaningVi: "Tính giá trị biểu thức" },
      { phraseEn: "difference / sum / product", meaningVi: "hiệu / tổng / tích" },
      { phraseEn: "even numbers whose sum is", meaningVi: "các số chẵn có tổng bằng" },
      { phraseEn: "Which one is greater", meaningVi: "So sánh biểu thức nào lớn hơn" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Chép biểu thức ra giấy, gạch chân các số có cùng thừa số hoặc đuôi cộng lại tròn 10 (như 2 + 8, 5 + 5, 4 + 6).",
      "Bước 2: Nhóm ngoặc hoặc bù tròn (ví dụ 99 = 100 − 1) để phép tính trở thành cộng trừ nhẩm gọn nhẹ.",
      "Bước 3: Kiểm tra lại chữ số hàng đơn vị và hàng cao nhất xem kết quả có khớp đề bài không.",
    ],
    commonTraps: [
      "Quên kiểm tra điều kiện phụ (ví dụ yêu cầu TẤT CẢ phải là số chẵn, nên dù tổng bằng 100 mà có số lẻ vẫn sai).",
      "Nhân nhầm khi quên tách phép tính hoặc cộng sai nhớ trong biểu thức nhiều bước.",
    ],
    workedExample: {
      promptEn: "Calculate: 45 × 19 + 23 × 19 + 32 × 19 = ?",
      promptVi: "Tính: 45 × 19 + 23 × 19 + 32 × 19 = ?",
      solutionStepsVi: [
        "Thấy cả 3 tích đều có chung thừa số 19.",
        "Đặt 19 ra ngoài: (45 + 23 + 32) × 19.",
        "Tính trong ngoặc: 45 + 23 + 32 = 100 → 100 × 19 = 1900.",
      ],
      answerVi: "1900 (Đáp án B)",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [1, 2, 3, 13, 15] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [1, 3, 8] },
    ],
  },
  {
    id: "number-sense",
    order: 2,
    titleVi: "Cấu tạo số, Giá trị hàng & Phép chia có dư",
    titleEn: "Place Value, Number Construction & Division with Remainder",
    color: "sky",
    emoji: "🔢",
    summaryVi:
      "Xác định chữ số và giá trị theo hàng (trăm, chục, đơn vị), lập số lớn nhất/nhỏ nhất thỏa mãn điều kiện và giải toán phép chia có dư.",
    englishSignals: [
      { phraseEn: "ones / tens / hundreds place", meaningVi: "hàng đơn vị / hàng chục / hàng trăm" },
      { phraseEn: "place value", meaningVi: "giá trị theo hàng của chữ số" },
      { phraseEn: "3-distinct-digit number", meaningVi: "số có 3 chữ số khác nhau" },
      { phraseEn: "greatest / smallest ... even / odd number", meaningVi: "số chẵn / lẻ lớn nhất / nhỏ nhất" },
      { phraseEn: "divided by ... remainder", meaningVi: "chia cho ... có số dư" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Kẻ sẵn các ô chữ số (Hàng trăm – Hàng chục – Hàng đơn vị) ra giấy nháp và ghi rõ điều kiện: khác nhau, chẵn/lẻ, hay chữ số đầu khác 0.",
      "Bước 2: Điền chữ số từ hàng quan trọng nhất (hàng đơn vị trước nếu cần chẵn/lẻ, hoặc hàng cao nhất trước nếu cần lớn nhất/nhỏ nhất).",
      "Bước 3: Với phép chia có dư, viết công thức Số bị chia = Thương × Số chia + Số dư và nhớ quy tắc vàng: Số dư lớn nhất = Số chia − 1.",
    ],
    commonTraps: [
      "Nhầm giữa 'chữ số ở hàng chục' (digit, ví dụ 9) và 'giá trị theo hàng' (place value, ví dụ 90).",
      "Quên điều kiện các chữ số phải KHÁC NHAU (distinct) hoặc lỡ đặt chữ số 0 đứng đầu.",
      "Trong phép chia có dư, quên rằng số dư luôn phải nhỏ hơn số chia (nên số dư = 6 thì số chia ít nhất là 7).",
    ],
    workedExample: {
      promptEn: "Find the values of A and B, given that the remainder is the greatest: A : B = 7 Remainder 6",
      promptVi: "Tìm A và B biết số dư là số dư lớn nhất có thể: A : B = 7 dư 6.",
      solutionStepsVi: [
        "Vì số dư lớn nhất có thể là 6 và số dư lớn nhất luôn kém số chia 1 đơn vị → Số chia B = 6 + 1 = 7.",
        "Tìm số bị chia: A = Thương × Số chia + Số dư = 7 × 7 + 6 = 49 + 6 = 55.",
        "Kiểm tra lại: 55 : 7 = 7 dư 6 (đúng).",
      ],
      answerVi: "A = 55, B = 7",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [27] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [10, 11, 18] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [14] },
      { examId: "gmaths-de-03-sep-g3", questionNumbers: [1, 2, 3, 4, 8, 9, 11, 13, 14, 15, 16, 19] },
    ],
  },
  {
    id: "cryptarithm",
    order: 3,
    titleVi: "Tìm chữ số ẩn (Cryptarithm)",
    titleEn: "Hidden Digits & Symbolic Arithmetic",
    color: "indigo",
    emoji: "🔍",
    summaryVi:
      "Bài toán thay chữ cái (a, b, c hoặc T, M, C) bằng các chữ số từ 0 đến 9 sao cho phép cộng hoặc phép nhân đúng.",
    englishSignals: [
      { phraseEn: "digit 0 to 9", meaningVi: "chữ số từ 0 đến 9" },
      { phraseEn: "different letters represent different digits", meaningVi: "chữ cái khác nhau ứng với chữ số khác nhau" },
      { phraseEn: "3-digit number", meaningVi: "số có 3 chữ số (chữ số đầu khác 0)" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Đặt phép tính theo cột dọc thật thẳng hàng (đơn vị, chục, trăm) ra giấy nháp.",
      "Bước 2: Giải từ cột hàng đơn vị trước (hoặc phân tích số ra thừa số với phép nhân), nhớ kỹ số 'nhớ' sang hàng kế tiếp.",
      "Bước 3: Thay ngược tất cả chữ số tìm được vào phép tính ban đầu và kiểm tra điều kiện khác nhau.",
    ],
    commonTraps: [
      "Quên mất phần nhớ (+1 hoặc +2) từ hàng đơn vị sang hàng chục khi đặt tính cộng.",
      "Quên đọc kỹ yêu cầu cuối cùng (ví dụ tìm phát biểu ĐÚNG hoặc tính tổng TMC + T + M chứ không phải chỉ tìm TMC).",
    ],
    workedExample: {
      promptEn: "a23 + 2b9 + 31c = 1,000",
      promptVi: "Tìm chữ số a, b, c sao cho a23 + 2b9 + 31c = 1000.",
      solutionStepsVi: [
        "Hàng đơn vị: 3 + 9 + c tận cùng là 0 → 12 + c = 20 → c = 8 (nhớ 2).",
        "Hàng chục: 2 + b + 1 + 2 (nhớ) = 10 → 5 + b = 10 → b = 5 (nhớ 1).",
        "Hàng trăm: a + 2 + 3 + 1 (nhớ) = 10 → a = 4.",
      ],
      answerVi: "a = 4, b = 5, c = 8 → b lớn hơn a đúng 1 đơn vị (Đáp án A)",
    },
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [14, 28] }],
  },
  {
    id: "word-problems",
    order: 4,
    titleVi: "Toán lời văn, Sơ đồ đoạn thẳng & Tính ngược",
    titleEn: "Word Problems, Bar Models & Working Backwards",
    color: "orange",
    emoji: "🧩",
    summaryVi:
      "Giải toán có lời văn nhiều bước bằng sơ đồ đoạn thẳng, rút về đơn vị, toán tuổi, tổng-hiệu-tỉ và kỹ thuật tính ngược từ kết quả cuối.",
    englishSignals: [
      { phraseEn: "twice as many / ... times as many", meaningVi: "gấp đôi / gấp ... lần" },
      { phraseEn: "take out half and put ... back", meaningVi: "lấy ra một nửa rồi bỏ lại ..." },
      { phraseEn: "... years later / older than", meaningVi: "... năm nữa / nhiều hơn ... tuổi" },
      { phraseEn: "share equally / give ... to", meaningVi: "chia đều / cho bạn khác" },
      { phraseEn: "half-filled / filled to its brim", meaningVi: "đựng một nửa / đựng đầy tràn" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Vẽ sơ đồ đoạn thẳng (hoặc sơ đồ mũi tên từng bước từ lúc đầu đến lúc cuối) ra giấy nháp.",
      "Bước 2: Nếu là bài tính ngược từ cuối, đi ngược từ phải sang trái và đổi ngược phép tính (+ thành −, − thành +, ÷2 thành ×2).",
      "Bước 3: Lấy đáp án vừa tìm được thế ngược lại từ đầu câu chuyện để kiểm tra khớp 100% dữ kiện.",
    ],
    commonTraps: [
      "Khi tính tổng số tuổi sau N năm, chỉ cộng N cho 1 người mà quên cộng N cho cả hai người (tổng tăng 2 × N).",
      "Ở bài tính ngược 'lấy nửa rồi bỏ lại 1 viên', chia/nhân 2 trước khi hoàn tác bước 'bỏ lại 1' (phải làm ngược thứ tự bước cuối trước!).",
      "Ở bài cân bình nước đầy và nửa bình, quên rằng khối lượng vỏ bình không đổi nên hiệu hai lần cân chính là một nửa lượng nước.",
    ],
    workedExample: {
      promptEn: "A mug weighs 180 g when water is filled to its brim. It weighs 120 g when it is half-filled with water. How heavy is the mug?",
      promptVi: "Một chiếc cốc đựng đầy nước nặng 180 g. Khi đựng một nửa nước thì cốc nặng 120 g. Hỏi riêng chiếc cốc nặng bao nhiêu gam?",
      solutionStepsVi: [
        "Cả hai lần cân đều gồm vỏ cốc, phần chênh lệch chính là một nửa lượng nước: 180 − 120 = 60 g.",
        "Lượng nước khi đựng đầy cốc là: 60 × 2 = 120 g.",
        "Cân nặng riêng chiếc cốc: 180 − 120 = 60 g.",
      ],
      answerVi: "60 g",
    },
    relatedQuestions: [
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [4, 6, 14] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [11, 16, 18, 20] },
      { examId: "gmaths-de-03-sep-g3", questionNumbers: [5, 6, 7, 18] },
    ],
  },
  {
    id: "geometry",
    order: 5,
    titleVi: "Hình học (Chu vi, Diện tích, Đối xứng, 3D & Ghép hình)",
    titleEn: "Geometry (Perimeter, Area, Symmetry, 3D & Spatial Puzzles)",
    color: "emerald",
    emoji: "📐",
    summaryVi:
      "Đếm số cạnh đa giác, trục đối xứng, tính chu vi hình ghép, diện tích/phân số phần tô đậm, xoay khối lập phương 3D và ghép hình không gian.",
    englishSignals: [
      { phraseEn: "perimeter / area", meaningVi: "chu vi / diện tích" },
      { phraseEn: "lines of symmetry", meaningVi: "trục đối xứng" },
      { phraseEn: "polygons with even numbers of sides", meaningVi: "đa giác có số cạnh là số chẵn" },
      { phraseEn: "cube / faces / opposite", meaningVi: "hình lập phương / các mặt / mặt đối diện" },
      { phraseEn: "shaded / cover exactly the empty area", meaningVi: "phần tô đậm / ghép vừa khít phần trống" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Vẽ phác lại hình ra giấy nháp, ghi rõ độ dài từng cạnh đã biết và đánh dấu các cạnh bằng nhau.",
      "Bước 2: Dùng bút đánh số 1, 2, 3... lên từng cạnh/hình tròn (để không đếm trùng giao điểm), hoặc kẻ thêm đường chia hình thành các phần bằng nhau.",
      "Bước 3: Với hình ghép, chỉ cộng các cạnh VIỀN NGOÀI cho chu vi; với khối lập phương 3D, liệt kê 4 mặt kề quanh 1 mặt để suy ra mặt đối diện.",
    ],
    commonTraps: [
      "Nhầm hình tròn (circle) là đa giác — đa giác chỉ gồm các đoạn thẳng!",
      "Khi tính chu vi hình ghép, cộng nhầm cả các đường gạch nối nằm bên trong.",
      "Đếm trùng các hình tròn ở góc chung của nhiều hình vuông lồng nhau, hoặc ghép hình không thử xoay mảnh ghép.",
    ],
    workedExample: {
      promptEn: "Square AEFD has AE = 5, EB = 4 inside rectangle ABCD. Find perimeter of BCFE.",
      promptVi: "Hình chữ nhật ABCD chứa hình vuông AEFD (AE = 5, EB = 4). Tính chu vi BCFE.",
      solutionStepsVi: [
        "Vì AEFD là hình vuông nên AD = EF = AE = 5.",
        "Hình chữ nhật BCFE có chiều dài EF = 5 và chiều rộng EB = 4.",
        "Chu vi BCFE = (5 + 4) × 2 = 18.",
      ],
      answerVi: "18 (Đáp án B)",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [4, 5, 6, 18, 26] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [7, 16] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [12, 17, 19] },
    ],
  },
  {
    id: "time-calendar",
    order: 6,
    titleVi: "Thời gian, Đồng hồ & Lịch",
    titleEn: "Time, Analog Clocks & Calendar",
    color: "amber",
    emoji: "⏰",
    summaryVi:
      "Đọc đồng hồ kim không số, cộng thêm số phút khi qua mốc 60 phút, tính khoảng thời gian qua nửa đêm (PM → AM) và tính thứ trong tuần.",
    englishSignals: [
      { phraseEn: "departs at ... takes ... minutes", meaningVi: "khởi hành lúc ... mất ... phút" },
      { phraseEn: "clock in the figure / daytime", meaningVi: "đồng hồ trong hình / ban ngày" },
      { phraseEn: "What day is the 5th of September?", meaningVi: "Ngày 5 tháng 9 là thứ mấy?" },
      { phraseEn: "pm ... am the next morning", meaningVi: "giờ tối hôm trước đến giờ sáng hôm sau" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Ghi giờ xuất phát (chú ý kim ngắn chưa chạm hẳn số 12 thì vẫn là 11 giờ!) hoặc ngày gốc.",
      "Bước 2: Quy đổi số phút lớn hơn 60 thành giờ + phút (hoặc đếm số ngày chênh lệch rồi chia cho 7 lấy số dư).",
      "Bước 3: Vẽ trục thời gian chia từng chặng tròn giờ hoặc chặng nửa đêm 12:00 (từ giờ tối đến 12:00 đêm, rồi từ 12:00 đêm đến sáng).",
    ],
    commonTraps: [
      "Nhìn đồng hồ 11:55 nhầm thành 12:55 vì thấy kim ngắn gần số 12.",
      "Quên số ngày trong tháng (tháng 8 có 31 ngày, nên 31 = 4 tuần + 3 ngày).",
      "Tính khoảng thời gian từ PM sang AM bị trừ thẳng thay vì tách qua mốc 12:00 đêm.",
    ],
    workedExample: {
      promptEn: "Train departs at 11:40 and takes 75 minutes. Arrival time?",
      promptVi: "Tàu chạy lúc 11:40, đi mất 75 phút. Đến nơi lúc mấy giờ?",
      solutionStepsVi: [
        "Đổi 75 phút = 1 giờ 15 phút.",
        "Từ 11:40 cộng 1 giờ thành 12:40.",
        "Cộng tiếp 15 phút thành 12:55.",
      ],
      answerVi: "12:55 (Đáp án C)",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [7, 8, 21] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [2, 19] },
      { examId: "gmaths-de-03-sep-g3", questionNumbers: [17] },
    ],
  },
  {
    id: "measurement",
    order: 7,
    titleVi: "Đo lường & Quy đổi đơn vị",
    titleEn: "Measurement & Unit Conversion",
    color: "teal",
    emoji: "⚖️",
    summaryVi:
      "Đổi lít sang mi-li-lít (1 L = 1000 mL), ki-lô-gam sang gam (1 kg = 1000 g) và giải toán chia phần / tìm thành phần còn thiếu.",
    englishSignals: [
      { phraseEn: "liters / milliliters / capacity", meaningVi: "lít / mi-li-lít / dung tích" },
      { phraseEn: "kilograms / grams / total weight", meaningVi: "ki-lô-gam / gam / tổng cân nặng" },
      { phraseEn: "fully poured into", meaningVi: "rót đầy hoàn toàn vào bao nhiêu ly" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Đổi TẤT CẢ số đo về cùng một đơn vị nhỏ nhất (mL hoặc gam) ngay từ đầu.",
      "Bước 2: Đặt tính cộng, trừ hoặc chia trên đơn vị đã đổi (chú ý 2 L 50 mL = 2050 mL chứ không phải 2500 mL!).",
      "Bước 3: Đọc lại câu hỏi xem cần số ly ĐẦY (bỏ phần dư) hay cần tách lại thành x kg và y gam.",
    ],
    commonTraps: [
      "Đổi sai 2 L 50 mL thành 2500 mL (thiếu số 0 ở hàng trăm vì 1 L = 1000 mL → 2050 mL).",
      "Rót sữa được 10 ly dư 50 mL nhưng lại làm tròn lên thành 11 ly — ly thứ 11 không đầy!",
    ],
    workedExample: {
      promptEn: "2 liters 50 milliliters poured into 200 mL glasses. How many full glasses?",
      promptVi: "2 lít 50 mL sữa rót vào các ly 200 mL. Được tối đa mấy ly đầy?",
      solutionStepsVi: [
        "Đổi: 2 L 50 mL = 2000 + 50 = 2050 mL.",
        "Chia: 2050 ÷ 200 = 10 (dư 50 mL).",
        "Phần dư 50 mL không rót đầy được thêm 1 ly nên chỉ được 10 ly đầy.",
      ],
      answerVi: "10 ly (Đáp án A)",
    },
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [16, 17] }],
  },
  {
    id: "patterns",
    order: 8,
    titleVi: "Quy luật hình lặp & Dãy số",
    titleEn: "Repeating Shape Patterns & Number Sequences",
    color: "purple",
    emoji: "🔁",
    summaryVi:
      "Tìm chu kỳ lặp lại của dãy hình/màu để suy ra vị trí thứ N bằng phép chia lấy dư, tách dãy số xen kẽ thành 2 dãy nhỏ, hoặc tìm quy luật số theo sơ đồ hình.",
    englishSignals: [
      { phraseEn: "pattern of shapes", meaningVi: "dãy quy luật các hình" },
      { phraseEn: "What is the 29th shape?", meaningVi: "Hình thứ 29 là hình nào?" },
      { phraseEn: "What is the next number?", meaningVi: "Số tiếp theo là số nào?" },
      { phraseEn: "missing number in the pattern", meaningVi: "số còn thiếu trong sơ đồ quy luật" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Khoanh nhóm một chu kỳ lặp lại hoàn chỉnh (đếm xem 1 chu kỳ có mấy hình) hoặc đánh dấu vị trí lẻ / chẵn cho dãy số.",
      "Bước 2: Với dãy lặp, lấy số thứ tự chia cho độ dài chu kỳ tìm số dư; với sơ đồ hình (toa tàu, hình thoi), thử mối quan hệ cộng/trừ/nhân giữa các số cùng vị trí ở 2 hình đầu.",
      "Bước 3: Đếm theo số dư (dư 1 là hình đầu tiên, chia hết là hình cuối chu kỳ) và kiểm tra quy luật ở mọi hình mẫu còn lại.",
    ],
    commonTraps: [
      "Khi chia hết (dư 0) lại chọn hình đầu tiên thay vì hình cuối cùng của chu kỳ.",
      "Trong dãy số xen kẽ, nhìn nhầm quy luật của dãy lẻ sang dãy chẵn.",
      "Với sơ đồ số (hình thoi, toa tàu), chỉ thử phép cộng ở hình đầu mà quên kiểm tra chéo sang hình thứ 2 và thứ 3.",
    ],
    workedExample: {
      promptEn: "125, 362, 127, 364, 129, 366, 131, ...",
      promptVi: "Tìm số tiếp theo của dãy: 125, 362, 127, 364, 129, 366, 131, ...",
      solutionStepsVi: [
        "Tách vị trí lẻ: 125, 127, 129, 131 (mỗi số tăng thêm 2).",
        "Tách vị trí chẵn: 362, 364, 366, ... (mỗi số cũng tăng thêm 2).",
        "Số cần tìm ở vị trí thứ 8 (vị trí chẵn) = 366 + 2 = 368.",
      ],
      answerVi: "368",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [19, 25] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [12, 13, 17] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [15] },
    ],
  },
  {
    id: "charts-probability",
    order: 9,
    titleVi: "Biểu đồ (Tranh, Cột, Tròn), Phân số & Xác suất",
    titleEn: "Charts (Picture, Bar, Pie), Fractions & Probability",
    color: "cyan",
    emoji: "📊",
    summaryVi:
      "Đọc biểu đồ tranh, biểu đồ cột, biểu đồ tròn (và phân số phần tương ứng), tìm ô thiếu trong bảng tổng, so sánh xác suất và chia phần.",
    englishSignals: [
      { phraseEn: "picture chart / Let ... represent", meaningVi: "biểu đồ tranh / quy ước 1 hình bằng" },
      { phraseEn: "bar graph / pie graph", meaningVi: "biểu đồ cột / biểu đồ tròn" },
      { phraseEn: "fraction presenting / one-fifth", meaningVi: "phân số biểu diễn / một phần năm (1/5)" },
      { phraseEn: "most possible chance", meaningVi: "khả năng xảy ra cao nhất" },
      { phraseEn: "equally divide ... left", meaningVi: "chia đều ... còn dư" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Khoanh tròn dòng 'Quy ước' (1 hình = 15 con), thang chia trục đứng (biểu đồ cột) hoặc dòng 'Total' (Tổng cộng) trước tiên.",
      "Bước 2: Ghi rõ số liệu thật của từng cột / từng phần ra giấy nháp rồi cộng lại thành Tổng số.",
      "Bước 3: Nếu đề hỏi phân số, viết `Phần cần tìm / Tổng số` và rút gọn về phân số tối giản (nếu cần).",
    ],
    commonTraps: [
      "Nhầm số hình vẽ trên biểu đồ tranh là số thật (ví dụ 3 hình bò nhưng thực tế là 3 × 15 = 45 con!).",
      "Trên biểu đồ cột, quên nhìn vạch giữa hai số (ví dụ giữa 20 và 30 là 25).",
      "Viết phân số mà quên kiểm tra xem đề đã rút gọn phân số hay chưa (ví dụ 2/8 = 1/4).",
    ],
    workedExample: {
      promptEn: "Farm B has 1 cow icon, Farm C has 2 cow icons (1 icon = 15 cows).",
      promptVi: "Trang trại B có 1 hình bò, trang trại C có 2 hình bò (1 hình = 15 con).",
      solutionStepsVi: [
        "Trang trại B có: 1 × 15 = 15 con bò.",
        "Trang trại C có: 2 × 15 = 30 con bò.",
        "Trang trại C nhiều hơn trang trại B: 30 − 15 = 15 con bò.",
      ],
      answerVi: "Farm C has 15 cows more than Farm B (Đáp án D)",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [10, 11, 12, 20] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [5] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] },
    ],
  },
  {
    id: "combinatorics-logic",
    order: 10,
    titleVi: "Đếm tổ hợp, Biểu đồ Venn & Chiến thuật logic",
    titleEn: "Counting, Venn Diagrams & Logical Strategy",
    color: "rose",
    emoji: "♟️",
    summaryVi:
      "Đếm số lập từ chữ số, đếm chữ số đánh trang sách, bài toán giao tập hợp (Biểu đồ Venn), đếm trận đấu, trò chơi chiến thuật và suy luận logic.",
    englishSignals: [
      { phraseEn: "How many ... numbers can be formed", meaningVi: "Lập được bao nhiêu số từ các chữ số" },
      { phraseEn: "digits used to write all page numbers", meaningVi: "số chữ số dùng để đánh số trang sách" },
      { phraseEn: "have a sister / brother / neither", meaningVi: "bài toán tập hợp giao nhau (Biểu đồ Venn)" },
      { phraseEn: "play exactly one match with another", meaningVi: "đấu vòng tròn 1 lượt" },
      { phraseEn: "guarantee a win / right positions", meaningVi: "đảm bảo chắc thắng / đúng vị trí" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Với bài đếm lập số, kẻ các ô chữ số và chọn các ô có điều kiện trước (hàng đơn vị phải chẵn nếu là số chẵn, hàng cao nhất ≠ 0), rồi nhân số cách chọn.",
      "Bước 2: Với bài Biểu đồ Venn, vẽ 2 vòng tròn giao nhau: lấy Tổng − Số bạn không thuộc vòng nào = Số bạn thuộc ít nhất 1 vòng, rồi lấy (Nhóm A + Nhóm B) − Số thuộc ít nhất 1 vòng = Phần giao nhau.",
      "Bước 3: Với bài đếm trận đấu dùng công thức N×(N−1)÷2; với trò chơi chiến thuật hoặc đoán số, suy luận lùi từ vị trí thắng chắc hoặc manh mối có nhiều chữ số đúng nhất.",
    ],
    commonTraps: [
      "Đếm lập số từ tập có chữ số 0 mà quên loại bỏ trường hợp 0 đứng đầu (hoặc đếm trùng khi số 0 vừa nằm ở cuối vừa không được đứng đầu).",
      "Đếm số trang sách mà quên tách riêng trang có 1 chữ số (trang 1–9 dùng 9 chữ số) và trang có 2 chữ số (mỗi trang dùng 2 chữ số).",
      "Trong bóng đá, quên rằng mỗi trận HÒA cho tổng 1+1 = 2 điểm, còn trận THẮNG-THUA cho 3+0 = 3 điểm.",
    ],
    workedExample: {
      promptEn: "10 teams, each plays every other team once. How many matches?",
      promptVi: "10 đội đấu vòng tròn 1 lượt. Có tất cả bao nhiêu trận đấu?",
      solutionStepsVi: [
        "Đội 1 đấu với 9 đội khác → 9 trận.",
        "Đội 2 đấu với 8 đội còn lại → 8 trận, cứ thế đến 1 trận.",
        "Tổng số trận = 9 + 8 + 7 + 6 + 5 + 4 + 3 + 2 + 1 = (10 × 9) ÷ 2 = 45 trận.",
      ],
      answerVi: "45 trận (Đáp án D)",
    },
    relatedQuestions: [
      { examId: "itmc-2019-g3", questionNumbers: [9, 22, 23, 24, 29, 30] },
      { examId: "gmaths-oct-12-10-g3", questionNumbers: [9, 15, 20] },
      { examId: "gmaths-de-02-nov-g3", questionNumbers: [13] },
      { examId: "gmaths-de-03-sep-g3", questionNumbers: [10, 12, 20] },
    ],
  },
];

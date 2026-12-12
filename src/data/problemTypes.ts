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
      { phraseEn: "divided exactly by ... nearest to", meaningVi: "chia hết cho ... và gần ... nhất" },
      { phraseEn: "even numbers whose sum is", meaningVi: "các số chẵn có tổng bằng" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Chép biểu thức ra giấy, gạch chân các số có cùng thừa số hoặc đuôi cộng lại tròn 10 (như 2 + 8, 5 + 5, 4 + 6).",
      "Bước 2: Nhóm ngoặc hoặc bù tròn (ví dụ 99 = 100 − 1) để phép tính trở thành cộng trừ nhẩm gọn nhẹ.",
      "Bước 3: Kiểm tra lại chữ số hàng đơn vị và hàng cao nhất xem kết quả có khớp đề bài không.",
    ],
    commonTraps: [
      "Quên kiểm tra điều kiện phụ (ví dụ Câu 2 yêu cầu TẤT CẢ phải là số chẵn, nên dù tổng bằng 100 mà có số lẻ vẫn sai).",
      "Với phép trừ hoặc tìm số gần nhất (Câu 27), quên so sánh khoảng cách cả hai phía (trước 1000 và sau 1000).",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [1, 2, 3, 13, 15, 27] }],
  },
  {
    id: "cryptarithm",
    order: 2,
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
    id: "geometry",
    order: 3,
    titleVi: "Hình học (Chu vi, Diện tích, Đối xứng, Đa giác)",
    titleEn: "Geometry (Perimeter, Area, Symmetry, Polygons)",
    color: "emerald",
    emoji: "📐",
    summaryVi:
      "Đếm số cạnh đa giác, đếm trục đối xứng, tính chu vi hình ghép và diện tích hình vuông, hình chữ nhật.",
    englishSignals: [
      { phraseEn: "perimeter / area", meaningVi: "chu vi / diện tích" },
      { phraseEn: "lines of symmetry", meaningVi: "trục đối xứng" },
      { phraseEn: "polygons with even numbers of sides", meaningVi: "đa giác có số cạnh là số chẵn" },
      { phraseEn: "equilateral", meaningVi: "đều (các cạnh bằng nhau)" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Vẽ phác lại hình ra giấy nháp, ghi rõ độ dài từng cạnh đã biết và cạnh bằng nhau.",
      "Bước 2: Dùng bút đánh số 1, 2, 3... lên từng cạnh (khi đếm cạnh đa giác hoặc tính chu vi) để không đếm trùng hay sót.",
      "Bước 3: Với hình ghép, chỉ cộng các cạnh VIỀN NGOÀI cho chu vi (không cộng đường gạch nối bên trong!).",
    ],
    commonTraps: [
      "Nhầm hình tròn (circle) là đa giác — đa giác chỉ gồm các đoạn thẳng!",
      "Khi tính chu vi hình ghép (Câu 26), cộng nhầm cả các cạnh nằm bên trong như BH và CG.",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [4, 5, 6, 18, 26] }],
  },
  {
    id: "time-calendar",
    order: 4,
    titleVi: "Thời gian, Đồng hồ & Lịch",
    titleEn: "Time, Analog Clocks & Calendar",
    color: "amber",
    emoji: "⏰",
    summaryVi:
      "Đọc đồng hồ kim không số, cộng thêm số phút khi qua mốc 60 phút, và tính thứ trong tuần giữa các ngày trong lịch.",
    englishSignals: [
      { phraseEn: "departs at ... takes ... minutes", meaningVi: "khởi hành lúc ... mất ... phút" },
      { phraseEn: "clock in the figure / daytime", meaningVi: "đồng hồ trong hình / ban ngày" },
      { phraseEn: "What day is the 5th of September?", meaningVi: "Ngày 5 tháng 9 là thứ mấy?" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Ghi giờ xuất phát (chú ý kim ngắn chưa chạm hẳn số 12 thì vẫn là 11 giờ!) hoặc ngày gốc.",
      "Bước 2: Quy đổi số phút lớn hơn 60 thành giờ + phút (hoặc đếm số ngày chênh lệch rồi chia cho 7 lấy số dư).",
      "Bước 3: Vẽ trục thời gian nhỏ theo từng bước nhảy (ví dụ +20 phút để tròn 12:00, rồi +55 phút) để không nhầm hệ 60 phút.",
    ],
    commonTraps: [
      "Nhìn đồng hồ 11:55 nhầm thành 12:55 vì thấy kim ngắn gần số 12.",
      "Quên số ngày trong tháng (tháng 8 có 31 ngày, nên 31 = 4 tuần + 3 ngày).",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [7, 8, 21] }],
  },
  {
    id: "measurement",
    order: 5,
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
    order: 6,
    titleVi: "Quy luật hình lặp & Dãy số xen kẽ",
    titleEn: "Repeating Shape Patterns & Alternating Sequences",
    color: "purple",
    emoji: "🔁",
    summaryVi:
      "Tìm chu kỳ lặp lại của dãy hình để suy ra vị trí thứ N bằng phép chia lấy dư, hoặc tách dãy số xen kẽ thành 2 dãy nhỏ.",
    englishSignals: [
      { phraseEn: "pattern of shapes", meaningVi: "dãy quy luật các hình" },
      { phraseEn: "What is the 29th shape?", meaningVi: "Hình thứ 29 là hình nào?" },
      { phraseEn: "What is the next number?", meaningVi: "Số tiếp theo là số nào?" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Khoanh nhóm một chu kỳ lặp lại hoàn chỉnh (đếm xem 1 chu kỳ có mấy hình) hoặc đánh dấu vị trí lẻ / chẵn cho dãy số.",
      "Bước 2: Lấy số thứ tự cần tìm chia cho độ dài chu kỳ để tìm số dư (với dãy số xen kẽ thì chỉ nhìn dãy vị trí chẵn hoặc lẻ tương ứng).",
      "Bước 3: Đếm theo số dư (dư 1 là hình đầu tiên, chia hết là hình cuối chu kỳ).",
    ],
    commonTraps: [
      "Khi chia hết (dư 0) lại chọn hình đầu tiên thay vì hình cuối cùng của chu kỳ.",
      "Trong dãy số xen kẽ (Câu 25), nhìn nhầm quy luật của dãy lẻ sang dãy chẵn.",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [19, 25] }],
  },
  {
    id: "charts-probability",
    order: 7,
    titleVi: "Biểu đồ tranh, Bảng số liệu & Xác suất",
    titleEn: "Picture Charts, Tables & Simple Probability",
    color: "cyan",
    emoji: "📊",
    summaryVi:
      "Đọc quy ước biểu đồ tranh, tìm ô còn thiếu trong bảng tổng, so sánh khả năng bốc trúng và đếm chấm chia phần.",
    englishSignals: [
      { phraseEn: "picture chart / Let ... represent", meaningVi: "biểu đồ tranh / quy ước 1 hình bằng" },
      { phraseEn: "most possible chance", meaningVi: "khả năng xảy ra cao nhất" },
      { phraseEn: "equally divide ... left", meaningVi: "chia đều ... còn dư" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Khoanh tròn dòng 'Quy ước' (ví dụ 1 con bò = 15 con) hoặc dòng 'Total' (Tổng cộng) trước tiên.",
      "Bước 2: Ghi số lượng thật ra bên cạnh từng hàng/từng màu trên giấy nháp.",
      "Bước 3: Đọc từng phát biểu A–E và kiểm tra đúng/sai với số liệu thật vừa ghi.",
    ],
    commonTraps: [
      "Nhầm số hình vẽ trên biểu đồ là số thật (ví dụ Farm A có 3 hình nhưng thực tế là 3 × 15 = 45 con bò!).",
      "Đếm sót chấm trong lưới hình chữ L (Câu 20) — nên tách hình chữ L thành 2 hình chữ nhật nhỏ để nhân rồi cộng.",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [10, 11, 12, 20] }],
  },
  {
    id: "combinatorics-logic",
    order: 8,
    titleVi: "Đếm trận đấu & Trò chơi chiến thuật logic",
    titleEn: "Match Counting, Tournaments & Logical Strategy",
    color: "rose",
    emoji: "♟️",
    summaryVi:
      "Đếm số cặp đấu vòng tròn, tính tổng điểm bảng đấu bóng đá, tìm chiến thuật chắc thắng ở trò chơi bốc/đặt bi và suy luận đoán số.",
    englishSignals: [
      { phraseEn: "play exactly one match with another", meaningVi: "đấu vòng tròn 1 lượt" },
      { phraseEn: "winner got 3 points / tie 1 point", meaningVi: "thắng 3 điểm / hòa 1 điểm" },
      { phraseEn: "guarantee a win", meaningVi: "đảm bảo chắc thắng" },
      { phraseEn: "right digits and right positions", meaningVi: "đúng chữ số và đúng vị trí" },
    ],
    threeStepsOnPaper: [
      "Bước 1: Với bài đếm trận đấu, dùng công thức bắt tay: lấy số đội đầu tiên đấu với (N−1) đội, rồi cộng lùi (9+8+...+1) hoặc N×(N−1)÷2.",
      "Bước 2: Với bài trò chơi chiến thuật (Câu 29), thử lùi từ ô cuối cùng: ô nào khiến đối thủ BẮT BUỘC đặt viên cuối thì đó là ô thắng của mình.",
      "Bước 3: Với bài đoán số (Câu 30), kẻ 4 ô trống `_ _ _ _` ra giấy, dùng manh mối chắc chắn nhất (3 đúng vị trí ở lượt 5) để loại dần.",
    ],
    commonTraps: [
      "Đếm trùng trận đấu (đội A gặp B cũng là đội B gặp A nên phải chia 2).",
      "Trong bóng đá, quên rằng mỗi trận HÒA chỉ cho tổng 1+1 = 2 điểm, còn trận THẮNG-THUA cho 3+0 = 3 điểm.",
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
    relatedQuestions: [{ examId: "itmc-2019-g3", questionNumbers: [9, 22, 23, 24, 29, 30] }],
  },
];

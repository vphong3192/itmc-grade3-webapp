export type ScienceIllustrationKey =
  | "eat-well-plate"
  | "circulatory"
  | "sheep"
  | "polluted-river";

export interface ScienceGuideLine {
  en: string;
  vi: string;
  highlightTerms: string[];
}

export interface ScienceGuideSection {
  id: string;
  number: number;
  titleEn: string;
  titleVi: string;
  illustration: ScienceIllustrationKey;
  accentColor: "emerald" | "rose" | "lime" | "amber";
  lines: ScienceGuideLine[];
}

export interface ScienceVocabItem {
  termEn: string;
  meaningVi: string;
  category: "Food & Digestion" | "Body Systems" | "Plants & Animals" | "Waste & Pollution";
  noteVi: string;
}

export const SCIENCE_GUIDE_SECTIONS: ScienceGuideSection[] = [
  {
    id: "food-digestion",
    number: 1,
    titleEn: "Food and digestion",
    titleVi: "Thức ăn và tiêu hóa",
    illustration: "eat-well-plate",
    accentColor: "emerald",
    lines: [
      {
        en: "Rice and potatoes belong to grains and tubers.",
        vi: "Gạo và khoai tây thuộc nhóm ngũ cốc và củ.",
        highlightTerms: ["grains and tubers"],
      },
      {
        en: "Beans are legumes. Chicken is an animal product.",
        vi: "Đậu thuộc nhóm các loại đậu. Thịt gà là sản phẩm từ động vật.",
        highlightTerms: ["legumes", "animal product"],
      },
      {
        en: "Fruit and vegetables give us vitamins. Chew with your teeth.",
        vi: "Trái cây và rau củ cung cấp vitamin cho chúng ta. Hãy nhai kỹ bằng răng.",
        highlightTerms: ["vitamins", "teeth"],
      },
      {
        en: "Food goes from the mouth down the esophagus to the stomach.",
        vi: "Thức ăn đi từ miệng xuống thực quản rồi tới dạ dày.",
        highlightTerms: ["mouth", "esophagus", "stomach"],
      },
      {
        en: "The small intestine absorbs most nutrients.",
        vi: "Ruột non hấp thụ hầu hết các chất dinh dưỡng.",
        highlightTerms: ["small intestine", "nutrients"],
      },
    ],
  },
  {
    id: "body-systems",
    number: 2,
    titleEn: "Body systems",
    titleVi: "Các hệ cơ quan trong cơ thể",
    illustration: "circulatory",
    accentColor: "rose",
    lines: [
      {
        en: "Respiratory • Air travels through the trachea to the lungs.",
        vi: "Hệ hô hấp • Không khí đi qua khí quản tới phổi.",
        highlightTerms: ["Respiratory", "trachea", "lungs"],
      },
      {
        en: "Circulatory • The heart pumps blood. Arteries carry it away.",
        vi: "Hệ tuần hoàn • Tim bơm máu. Động mạch dẫn máu đi ra khỏi tim.",
        highlightTerms: ["Circulatory", "heart", "Arteries"],
      },
      {
        en: "Digestive • The stomach and intestines help break down food.",
        vi: "Hệ tiêu hóa • Dạ dày và ruột giúp nghiền nhỏ, tiêu hóa thức ăn.",
        highlightTerms: ["Digestive", "stomach", "intestines"],
      },
      {
        en: "Excretory • Kidneys filter blood and make urine.",
        vi: "Hệ bài tiết • Thận lọc máu và tạo thành nước tiểu.",
        highlightTerms: ["Excretory", "Kidneys", "urine"],
      },
    ],
  },
  {
    id: "plants-animals",
    number: 3,
    titleEn: "Plants and animals",
    titleVi: "Thực vật và động vật",
    illustration: "sheep",
    accentColor: "lime",
    lines: [
      {
        en: "Roots take in water and minerals. Stomata are tiny leaf holes.",
        vi: "Rễ hút nước và khoáng chất. Khí khổng là những lỗ nhỏ xíu trên lá.",
        highlightTerms: ["Roots", "minerals", "Stomata"],
      },
      {
        en: "Chlorophyll captures light. Leaves use light, carbon dioxide and water to make sugar. This is photosynthesis.",
        vi: "Chất diệp lục hấp thụ ánh sáng. Lá dùng ánh sáng, khí CO₂ và nước để tạo đường. Quá trình này là quang hợp.",
        highlightTerms: ["Chlorophyll", "carbon dioxide", "sugar", "photosynthesis"],
      },
      {
        en: "Herbivores eat plants. Carnivores eat meat.",
        vi: "Động vật ăn cỏ ăn thực vật. Động vật ăn thịt ăn thịt.",
        highlightTerms: ["Herbivores", "Carnivores"],
      },
      {
        en: "Omnivores eat both plants and animals.",
        vi: "Động vật ăn tạp ăn cả thực vật và động vật.",
        highlightTerms: ["Omnivores"],
      },
    ],
  },
  {
    id: "waste-pollution",
    number: 4,
    titleEn: "Waste and pollution",
    titleVi: "Rác thải và ô nhiễm",
    illustration: "polluted-river",
    accentColor: "amber",
    lines: [
      {
        en: "Household waste comes from homes. Factories make industrial waste. Look at where the waste comes from.",
        vi: "Rác sinh hoạt đến từ gia đình. Nhà máy tạo ra rác công nghiệp. Hãy nhìn vào nguồn gốc của rác.",
        highlightTerms: ["Household waste", "industrial waste"],
      },
      {
        en: "Smoke pollutes air. Rubbish in rivers pollutes water.",
        vi: "Khói làm ô nhiễm không khí. Rác dưới sông làm ô nhiễm nước.",
        highlightTerms: ["air", "water"],
      },
      {
        en: "Too much pesticide can pollute soil and harm plants.",
        vi: "Quá nhiều thuốc trừ sâu làm ô nhiễm đất và gây hại cho cây.",
        highlightTerms: ["pesticide", "soil"],
      },
      {
        en: "Dirty water can carry germs that make people sick.",
        vi: "Nước bẩn có thể mang vi khuẩn gây bệnh cho con người.",
        highlightTerms: ["germs"],
      },
    ],
  },
];

export const SCIENCE_VOCABULARY: ScienceVocabItem[] = [
  // Food & Digestion
  { termEn: "grains and tubers", meaningVi: "ngũ cốc và củ", category: "Food & Digestion", noteVi: "VD: rice (gạo), potatoes (khoai tây)" },
  { termEn: "legumes", meaningVi: "các loại đậu", category: "Food & Digestion", noteVi: "VD: beans (đậu)" },
  { termEn: "animal product", meaningVi: "sản phẩm từ động vật", category: "Food & Digestion", noteVi: "VD: chicken (thịt gà), eggs (trứng)" },
  { termEn: "vitamins", meaningVi: "vitamin", category: "Food & Digestion", noteVi: "Có nhiều trong trái cây và rau củ" },
  { termEn: "mouth", meaningVi: "miệng", category: "Food & Digestion", noteVi: "Nơi nhai thức ăn bằng răng" },
  { termEn: "esophagus", meaningVi: "thực quản", category: "Food & Digestion", noteVi: "Ống dẫn thức ăn từ miệng xuống dạ dày" },
  { termEn: "stomach", meaningVi: "dạ dày", category: "Food & Digestion", noteVi: "Nơi nghiền và tiêu hóa thức ăn" },
  { termEn: "small intestine", meaningVi: "ruột non", category: "Food & Digestion", noteVi: "Hấp thụ hầu hết chất dinh dưỡng" },
  { termEn: "nutrients", meaningVi: "chất dinh dưỡng", category: "Food & Digestion", noteVi: "Giúp cơ thể lớn lên và khỏe mạnh" },
  // Body Systems
  { termEn: "respiratory system", meaningVi: "hệ hô hấp", category: "Body Systems", noteVi: "Gồm khí quản và phổi" },
  { termEn: "trachea", meaningVi: "khí quản", category: "Body Systems", noteVi: "Đưa không khí xuống phổi" },
  { termEn: "lungs", meaningVi: "phổi", category: "Body Systems", noteVi: "Cơ quan hít thở oxy" },
  { termEn: "circulatory system", meaningVi: "hệ tuần hoàn", category: "Body Systems", noteVi: "Gồm tim và mạch máu" },
  { termEn: "heart", meaningVi: "tim", category: "Body Systems", noteVi: "Bơm máu đi khắp cơ thể" },
  { termEn: "arteries", meaningVi: "động mạch", category: "Body Systems", noteVi: "Dẫn máu đi ra khỏi tim" },
  { termEn: "digestive system", meaningVi: "hệ tiêu hóa", category: "Body Systems", noteVi: "Dạ dày và ruột tiêu hóa thức ăn" },
  { termEn: "excretory system", meaningVi: "hệ bài tiết", category: "Body Systems", noteVi: "Thận lọc máu, thải nước tiểu" },
  { termEn: "kidneys", meaningVi: "thận", category: "Body Systems", noteVi: "Lọc máu và tạo nước tiểu (urine)" },
  // Plants & Animals
  { termEn: "roots", meaningVi: "rễ cây", category: "Plants & Animals", noteVi: "Hút nước và khoáng chất từ đất" },
  { termEn: "minerals", meaningVi: "khoáng chất", category: "Plants & Animals", noteVi: "Cây hấp thụ từ đất qua rễ" },
  { termEn: "stomata", meaningVi: "khí khổng", category: "Plants & Animals", noteVi: "Lỗ nhỏ trên lá để lấy khí CO₂" },
  { termEn: "chlorophyll", meaningVi: "chất diệp lục", category: "Plants & Animals", noteVi: "Chất màu xanh hấp thụ ánh sáng" },
  { termEn: "carbon dioxide", meaningVi: "khí cacbonic (CO₂)", category: "Plants & Animals", noteVi: "Khí lá cây hút vào để quang hợp" },
  { termEn: "photosynthesis", meaningVi: "quá trình quang hợp", category: "Plants & Animals", noteVi: "Cây tạo đường từ ánh sáng, CO₂ và nước" },
  { termEn: "oxygen", meaningVi: "khí oxy (O₂)", category: "Plants & Animals", noteVi: "Khí cần cho sự hô hấp" },
  { termEn: "herbivore", meaningVi: "động vật ăn cỏ", category: "Plants & Animals", noteVi: "Chỉ ăn thực vật (VD: sheep)" },
  { termEn: "carnivore", meaningVi: "động vật ăn thịt", category: "Plants & Animals", noteVi: "Chỉ ăn thịt (VD: polar bear)" },
  { termEn: "omnivore", meaningVi: "động vật ăn tạp", category: "Plants & Animals", noteVi: "Ăn cả cây và thịt (VD: pig)" },
  // Waste & Pollution
  { termEn: "household waste", meaningVi: "rác thải sinh hoạt", category: "Waste & Pollution", noteVi: "Rác từ nhà ở, nhà bếp" },
  { termEn: "industrial waste", meaningVi: "rác thải công nghiệp", category: "Waste & Pollution", noteVi: "Rác từ nhà máy, xưởng sản xuất" },
  { termEn: "pesticide", meaningVi: "thuốc trừ sâu", category: "Waste & Pollution", noteVi: "Dùng quá nhiều gây ô nhiễm đất" },
  { termEn: "germs", meaningVi: "vi khuẩn / mầm bệnh", category: "Waste & Pollution", noteVi: "Có trong nước bẩn, gây bệnh" },
];

// ==========================================
// Page 2 — Activity 1: Sort the lunch tray
// ==========================================

export type FoodGroupId = "grains-tubers" | "fruits-vegetables" | "legumes-animal";

export interface LunchFoodItem {
  id: string;
  label: string;
  vi: string;
  emoji: string;
  groupId: FoodGroupId;
}

export interface LunchFoodGroup {
  id: FoodGroupId;
  titleEn: string;
  titleVi: string;
  colorClass: string;
}

export const LUNCH_TRAY_DATA = {
  titleEn: "Sort the lunch tray",
  titleVi: "Phân loại khay cơm trưa",
  instructionEn: "Write each food in the right group. Use every food once.",
  instructionVi: "Xếp mỗi món ăn vào đúng nhóm. Mỗi món chỉ dùng 1 lần.",
  foods: [
    { id: "rice", label: "rice", vi: "cơm / gạo", emoji: "🍚", groupId: "grains-tubers" },
    { id: "apples", label: "apples", vi: "táo", emoji: "🍎", groupId: "fruits-vegetables" },
    { id: "beans", label: "beans", vi: "đậu", emoji: "🫘", groupId: "legumes-animal" },
    { id: "chicken", label: "chicken", vi: "thịt gà", emoji: "🍗", groupId: "legumes-animal" },
    { id: "carrots", label: "carrots", vi: "cà rốt", emoji: "🥕", groupId: "fruits-vegetables" },
    { id: "potatoes", label: "potatoes", vi: "khoai tây", emoji: "🥔", groupId: "grains-tubers" },
  ] as LunchFoodItem[],
  groups: [
    {
      id: "grains-tubers",
      titleEn: "Grains and tubers",
      titleVi: "Ngũ cốc và củ",
      colorClass: "bg-amber-50 border-amber-300 text-amber-900",
    },
    {
      id: "fruits-vegetables",
      titleEn: "Fruits and vegetables",
      titleVi: "Trái cây và rau củ",
      colorClass: "bg-emerald-50 border-emerald-300 text-emerald-900",
    },
    {
      id: "legumes-animal",
      titleEn: "Legumes and animal products",
      titleVi: "Các loại đậu và sản phẩm động vật",
      colorClass: "bg-rose-50 border-rose-300 text-rose-900",
    },
  ] as LunchFoodGroup[],
  followUpPromptEn: "Nam eats rice and chicken. Add one food from the missing group.",
  followUpPromptVi: "Nam ăn cơm (rice) và thịt gà (chicken). Thêm 1 món ăn thuộc nhóm còn thiếu.",
  followUpHintVi:
    "Rice thuộc nhóm Grains & tubers, chicken thuộc nhóm Legumes & animal products. Vậy nhóm còn thiếu là Fruits and vegetables (VD: apples hoặc carrots).",
  acceptedMissingFoods: [
    "apples",
    "apple",
    "carrots",
    "carrot",
    "banana",
    "bananas",
    "orange",
    "oranges",
    "broccoli",
    "spinach",
    "tomato",
    "tomatoes",
    "cucumber",
    "salad",
    "grapes",
    "grape",
    "mango",
    "watermelon",
    "lettuce",
    "cabbage",
    "pear",
    "pears",
    "strawberry",
    "strawberries",
    "vegetable",
    "vegetables",
    "fruit",
    "fruits",
  ],
};

// ==========================================
// Page 2 — Activity 2: Follow a bite of food
// ==========================================

export interface DigestionSlot {
  slot: 7 | 8 | 9 | 10;
  correctAnswer: string;
  acceptedAnswers: string[];
  viLabel: string;
  noteVi: string;
}

export const DIGESTION_DATA = {
  titleEn: "Follow a bite of food",
  titleVi: "Theo dõi đường đi của miếng thức ăn",
  instructionEn: "Match the numbers to the organs. Write the names on the lines.",
  instructionVi: "Nối các số 7–10 với đúng tên cơ quan tiêu hóa.",
  wordBank: ["small intestine", "stomach", "mouth", "esophagus"],
  slots: [
    {
      slot: 7,
      correctAnswer: "mouth",
      acceptedAnswers: ["mouth"],
      viLabel: "Miệng",
      noteVi: "Nơi thức ăn đi vào và được nhai nhỏ.",
    },
    {
      slot: 8,
      correctAnswer: "esophagus",
      acceptedAnswers: ["esophagus", "oesophagus"],
      viLabel: "Thực quản",
      noteVi: "Ống dẫn thức ăn từ cổ họng xuống dạ dày.",
    },
    {
      slot: 9,
      correctAnswer: "stomach",
      acceptedAnswers: ["stomach"],
      viLabel: "Dạ dày",
      noteVi: "Túi cơ hình chữ J giúp nhào trộn và tiêu hóa thức ăn.",
    },
    {
      slot: 10,
      correctAnswer: "small intestine",
      acceptedAnswers: ["small intestine"],
      viLabel: "Ruột non",
      noteVi: "Nơi hấp thụ hầu hết chất dinh dưỡng vào máu.",
    },
  ] as DigestionSlot[],
  circlePromptEn: "Circle the number of the organ that absorbs most nutrients.",
  circlePromptVi: "Khoanh tròn số của cơ quan hấp thụ hầu hết chất dinh dưỡng.",
  circleOptions: [8, 9, 10] as const,
  circleCorrect: 10 as const,
  circleExplainVi: "Đáp án đúng là 10 — small intestine (ruột non) hấp thụ hầu hết chất dinh dưỡng.",
};

// ==========================================
// Page 2 — Activity 3: Name the body systems
// ==========================================

export type BodySystemType = "respiratory" | "digestive" | "circulatory" | "excretory";
export type BodySystemLetter = "A" | "B" | "C" | "D";

export const BODY_SYSTEMS_DATA = {
  titleEn: "Name the body systems",
  titleVi: "Gọi tên các hệ cơ quan",
  instructionEn: "Write the correct letter under each picture.",
  instructionVi: "Chọn chữ cái đúng (A, B, C, D) dưới mỗi hình.",
  legend: [
    { letter: "A" as BodySystemLetter, labelEn: "circulatory", labelVi: "hệ tuần hoàn" },
    { letter: "B" as BodySystemLetter, labelEn: "excretory", labelVi: "hệ bài tiết" },
    { letter: "C" as BodySystemLetter, labelEn: "respiratory", labelVi: "hệ hô hấp" },
    { letter: "D" as BodySystemLetter, labelEn: "digestive", labelVi: "hệ tiêu hóa" },
  ],
  pictures: [
    {
      id: "pic-1",
      svgType: "respiratory" as BodySystemType,
      correctLetter: "C" as BodySystemLetter,
      hintVi: "Thấy mũi, khí quản và hai lá phổi.",
    },
    {
      id: "pic-2",
      svgType: "digestive" as BodySystemType,
      correctLetter: "D" as BodySystemLetter,
      hintVi: "Thấy thực quản, dạ dày và ruột.",
    },
    {
      id: "pic-3",
      svgType: "circulatory" as BodySystemType,
      correctLetter: "A" as BodySystemLetter,
      hintVi: "Thấy tim và mạng lưới mạch máu khắp cơ thể.",
    },
    {
      id: "pic-4",
      svgType: "excretory" as BodySystemType,
      correctLetter: "B" as BodySystemLetter,
      hintVi: "Thấy hai quả thận và bàng quang.",
    },
  ],
};

// ==========================================
// Page 3 — Activity 4: Solve the body riddles
// ==========================================

export interface BodyRiddleItem {
  id: string;
  riddleEn: string;
  riddleVi: string;
  correctAnswer: string;
  acceptedAnswers: string[];
  explainVi: string;
}

export const BODY_RIDDLES_DATA = {
  titleEn: "Solve the body riddles",
  titleVi: "Giải câu đố về cơ thể",
  instructionEn: "Read each clue and write the correct body part.",
  instructionVi: "Đọc gợi ý và viết tên bộ phận cơ thể tương ứng.",
  helperBank: ["heart", "trachea", "arteries", "lungs", "kidneys"],
  items: [
    {
      id: "riddle-1",
      riddleEn: "I carry air to your lungs.",
      riddleVi: "Tớ dẫn không khí đi tới phổi của bạn.",
      correctAnswer: "trachea",
      acceptedAnswers: ["trachea", "the trachea", "windpipe"],
      explainVi: "Trachea (khí quản) là ống dẫn không khí xuống phổi.",
    },
    {
      id: "riddle-2",
      riddleEn: "I pump blood around your body.",
      riddleVi: "Tớ bơm máu đi khắp cơ thể bạn.",
      correctAnswer: "heart",
      acceptedAnswers: ["heart", "the heart"],
      explainVi: "Heart (tim) bơm máu đi nuôi toàn bộ cơ thể.",
    },
    {
      id: "riddle-3",
      riddleEn: "We carry blood away from your heart.",
      riddleVi: "Chúng tớ mang máu đi ra khỏi tim.",
      correctAnswer: "arteries",
      acceptedAnswers: ["arteries", "the arteries", "artery"],
      explainVi: "Arteries (động mạch) dẫn máu từ tim đi ra các cơ quan.",
    },
  ] as BodyRiddleItem[],
};

// ==========================================
// Page 3 — Activity 5: How does a plant make food?
// ==========================================

export interface PlantGapItem {
  id: string;
  beforeEn: string;
  afterEn: string;
  vi: string;
  correctAnswer: string;
  explainVi: string;
}

export const PLANT_FOOD_DATA = {
  titleEn: "How does a plant make food?",
  titleVi: "Cây tạo ra thức ăn như thế nào?",
  instructionEn: "Fill the gaps. One word is extra.",
  instructionVi: "Điền từ vào chỗ trống. Có 1 từ bị thừa.",
  wordBank: ["chlorophyll", "roots", "carbon dioxide", "photosynthesis", "oxygen"],
  extraWord: "oxygen",
  extraWordNoteVi:
    "Từ thừa là \"oxygen\" (khí oxy): đây là khí cây thả ra, không phải nguyên liệu hay bộ phận cần điền trong 4 câu trên.",
  items: [
    {
      id: "plant-1",
      beforeEn: "The",
      afterEn: "take in water and minerals from the soil.",
      vi: "___ hút nước và khoáng chất từ đất.",
      correctAnswer: "roots",
      explainVi: "Roots (rễ cây) hút nước và khoáng chất trong đất.",
    },
    {
      id: "plant-2",
      beforeEn: "Leaves take in",
      afterEn: "through tiny holes called stomata.",
      vi: "Lá cây hút ___ qua các lỗ nhỏ gọi là khí khổng.",
      correctAnswer: "carbon dioxide",
      explainVi: "Lá hút carbon dioxide (khí CO₂) qua stomata.",
    },
    {
      id: "plant-3",
      beforeEn: "Green",
      afterEn: "captures energy from sunlight.",
      vi: "___ màu xanh hấp thụ năng lượng từ ánh sáng mặt trời.",
      correctAnswer: "chlorophyll",
      explainVi: "Chlorophyll (chất diệp lục) có màu xanh, giúp hấp thụ ánh sáng.",
    },
    {
      id: "plant-4",
      beforeEn: "The plant makes sugar. This process is called",
      afterEn: ".",
      vi: "Cây tạo ra đường. Quá trình này gọi là ___.",
      correctAnswer: "photosynthesis",
      explainVi: "Photosynthesis là quá trình quang hợp của cây.",
    },
  ] as PlantGapItem[],
};

// ==========================================
// Page 3 — Activity 6: Who eats what?
// ==========================================

export type DietLetter = "H" | "C" | "O";
export type AnimalType = "sheep" | "polar-bear" | "pig";

export const WHO_EATS_WHAT_DATA = {
  titleEn: "Who eats what?",
  titleVi: "Con vật nào ăn gì?",
  instructionEn: "Write H for herbivore, C for carnivore or O for omnivore under each animal.",
  instructionVi: "Chọn H (ăn cỏ), C (ăn thịt), hoặc O (ăn tạp) dưới mỗi con vật.",
  options: [
    { letter: "H" as DietLetter, labelEn: "Herbivore", labelVi: "Ăn cỏ (cây)" },
    { letter: "C" as DietLetter, labelEn: "Carnivore", labelVi: "Ăn thịt" },
    { letter: "O" as DietLetter, labelEn: "Omnivore", labelVi: "Ăn tạp" },
  ],
  animals: [
    {
      id: "sheep",
      svgType: "sheep" as AnimalType,
      labelEn: "Sheep • grass",
      labelVi: "Cừu • cỏ",
      correct: "H" as DietLetter,
      explainVi: "Cừu chỉ ăn cỏ (thực vật) → Herbivore (H).",
    },
    {
      id: "polar-bear",
      svgType: "polar-bear" as AnimalType,
      labelEn: "Polar bear • seals",
      labelVi: "Gấu Bắc Cực • hải cẩu",
      correct: "C" as DietLetter,
      explainVi: "Gấu Bắc Cực ăn hải cẩu (thịt) → Carnivore (C).",
    },
    {
      id: "pig",
      svgType: "pig" as AnimalType,
      labelEn: "Pig • plants and meat",
      labelVi: "Lợn • thực vật và thịt",
      correct: "O" as DietLetter,
      explainVi: "Lợn ăn cả thực vật và thịt → Omnivore (O).",
    },
  ],
};

// ==========================================
// Page 3 — Activity 7: Pollution patrol
// ==========================================

export interface PollutionRow {
  id: string;
  promptEn: string;
  promptVi: string;
  options: string[];
  correct: string;
  explainVi: string;
}

export const POLLUTION_PATROL_DATA = {
  titleEn: "Pollution patrol",
  titleVi: "Đội tuần tra chống ô nhiễm",
  instructionEn: "Circle the type of waste or pollution in each row.",
  instructionVi: "Khoanh tròn loại rác thải hoặc loại ô nhiễm đúng ở mỗi dòng.",
  optionLabelsVi: {
    household: "sinh hoạt",
    industrial: "công nghiệp",
    air: "không khí",
    water: "nước",
    soil: "đất",
  } as Record<string, string>,
  rows: [
    {
      id: "pol-1",
      promptEn: "Vegetable peels from a kitchen at home",
      promptVi: "Vỏ rau củ từ nhà bếp ở nhà",
      options: ["household", "industrial"],
      correct: "household",
      explainVi: "Rác từ nhà bếp gia đình là rác thải sinh hoạt (household).",
    },
    {
      id: "pol-2",
      promptEn: "Waste dye from a clothes factory",
      promptVi: "Thuốc nhuộm thải ra từ nhà máy quần áo",
      options: ["household", "industrial"],
      correct: "industrial",
      explainVi: "Rác từ nhà máy là rác thải công nghiệp (industrial).",
    },
    {
      id: "pol-3",
      promptEn: "Smoke from cars and motorbikes",
      promptVi: "Khói từ ô tô và xe máy",
      options: ["air", "water", "soil"],
      correct: "air",
      explainVi: "Khói xe làm ô nhiễm không khí (air).",
    },
    {
      id: "pol-4",
      promptEn: "Plastic bags floating in a river",
      promptVi: "Túi ni lông nổi trên sông",
      options: ["air", "water", "soil"],
      correct: "water",
      explainVi: "Rác trên sông làm ô nhiễm nguồn nước (water).",
    },
    {
      id: "pol-5",
      promptEn: "Too much pesticide soaking into the ground",
      promptVi: "Quá nhiều thuốc trừ sâu ngấm vào lòng đất",
      options: ["air", "water", "soil"],
      correct: "soil",
      explainVi: "Thuốc trừ sâu ngấm vào đất gây ô nhiễm đất (soil).",
    },
  ] as PollutionRow[],
};

// ==========================================
// Page 4 — Activity 8: Science word hunt (15x15)
// ==========================================

export interface WordHuntEntry {
  word: string;
  row: number;
  col: number;
  dr: number;
  dc: number;
  columnGroup: 1 | 2 | 3;
  meaningVi: string;
  clueEn: string;
  clueVi: string;
}

export const WORD_HUNT_GRID: string[] = [
  "RZARTERIESYJWEV",
  "XTJWTRIPGOGFARM",
  "SRNGQJDGHCWTROE",
  "UAHQKFOFRCZPYOZ",
  "NCEOXYGENAEOVTW",
  "LHRETDGQGXIHOSQ",
  "IEBTSNUTRIENTSQ",
  "GAINORDOEXYWSBL",
  "HZVKISWSMHEARTX",
  "TAOELATWTNXIEAC",
  "ZQRHTOIZAPIQJLO",
  "SSEEMOSPDSEVUNW",
  "LSRAHFCJKUTNOTE",
  "EACEYYWRFUGEPRJ",
  "QHFXKIZRRSMJCRE",
];

export const WORD_HUNT_WORDS: WordHuntEntry[] = [
  // Column 1
  {
    word: "STOMACH",
    row: 8,
    col: 7,
    dr: 1,
    dc: -1,
    columnGroup: 1,
    meaningVi: "dạ dày",
    clueEn: "This organ receives food from the esophagus and helps break it down.",
    clueVi: "Cơ quan nhận thức ăn từ thực quản và giúp nghiền nhỏ thức ăn.",
  },
  {
    word: "HEART",
    row: 8,
    col: 9,
    dr: 0,
    dc: 1,
    columnGroup: 1,
    meaningVi: "tim",
    clueEn: "I pump blood around your whole body.",
    clueVi: "Cơ quan bơm máu đi khắp cơ thể.",
  },
  {
    word: "OXYGEN",
    row: 4,
    col: 3,
    dr: 0,
    dc: 1,
    columnGroup: 1,
    meaningVi: "khí oxy",
    clueEn: "A gas in the air that people and animals breathe in.",
    clueVi: "Loại khí trong không khí mà người và động vật hít vào.",
  },
  {
    word: "HERBIVORE",
    row: 3,
    col: 2,
    dr: 1,
    dc: 0,
    columnGroup: 1,
    meaningVi: "động vật ăn cỏ",
    clueEn: "An animal like a sheep that eats only plants.",
    clueVi: "Loài động vật (như cừu) chỉ ăn thực vật.",
  },
  {
    word: "SOIL",
    row: 6,
    col: 4,
    dr: 1,
    dc: 0,
    columnGroup: 1,
    meaningVi: "đất",
    clueEn: "Too much pesticide can pollute this, where plants grow.",
    clueVi: "Quá nhiều thuốc trừ sâu sẽ làm ô nhiễm nơi cây mọc lên.",
  },
  // Column 2
  {
    word: "NUTRIENTS",
    row: 6,
    col: 5,
    dr: 0,
    dc: 1,
    columnGroup: 2,
    meaningVi: "chất dinh dưỡng",
    clueEn: "The small intestine absorbs most of these from food.",
    clueVi: "Ruột non hấp thụ hầu hết thứ này từ thức ăn.",
  },
  {
    word: "ARTERIES",
    row: 0,
    col: 2,
    dr: 0,
    dc: 1,
    columnGroup: 2,
    meaningVi: "động mạch",
    clueEn: "We carry blood away from your heart.",
    clueVi: "Các mạch máu đưa máu đi ra khỏi tim.",
  },
  {
    word: "SUNLIGHT",
    row: 2,
    col: 0,
    dr: 1,
    dc: 0,
    columnGroup: 2,
    meaningVi: "ánh sáng mặt trời",
    clueEn: "Green chlorophyll captures energy from this to make food.",
    clueVi: "Chất diệp lục hấp thụ năng lượng từ nguồn sáng này.",
  },
  {
    word: "OMNIVORE",
    row: 7,
    col: 7,
    dr: 1,
    dc: 1,
    columnGroup: 2,
    meaningVi: "động vật ăn tạp",
    clueEn: "An animal like a pig that eats both plants and animals.",
    clueVi: "Loài động vật (như lợn) ăn cả thực vật và động vật.",
  },
  {
    word: "WATER",
    row: 8,
    col: 6,
    dr: 1,
    dc: -1,
    columnGroup: 2,
    meaningVi: "nước",
    clueEn: "Roots take this in from soil, and rubbish in rivers pollutes it.",
    clueVi: "Rễ hút thứ này từ đất, và rác ở sông làm nó bị ô nhiễm.",
  },
  // Column 3
  {
    word: "LUNGS",
    row: 10,
    col: 13,
    dr: 1,
    dc: -1,
    columnGroup: 3,
    meaningVi: "phổi",
    clueEn: "Air travels through the trachea into these organs.",
    clueVi: "Không khí đi qua khí quản để vào hai cơ quan này.",
  },
  {
    word: "TRACHEA",
    row: 1,
    col: 1,
    dr: 1,
    dc: 0,
    columnGroup: 3,
    meaningVi: "khí quản",
    clueEn: "I carry air down to your lungs.",
    clueVi: "Ống dẫn không khí xuống phổi.",
  },
  {
    word: "ROOTS",
    row: 1,
    col: 13,
    dr: 1,
    dc: 0,
    columnGroup: 3,
    meaningVi: "rễ cây",
    clueEn: "The part of a plant that takes in water and minerals from the soil.",
    clueVi: "Bộ phận của cây hút nước và khoáng chất từ đất.",
  },
  {
    word: "WASTE",
    row: 9,
    col: 7,
    dr: 1,
    dc: 1,
    columnGroup: 3,
    meaningVi: "rác thải",
    clueEn: "Can be household (from homes) or industrial (from factories).",
    clueVi: "Có thể là loại sinh hoạt (nhà ở) hoặc công nghiệp (nhà máy).",
  },
  {
    word: "GRAINS",
    row: 2,
    col: 7,
    dr: 1,
    dc: 1,
    columnGroup: 3,
    meaningVi: "ngũ cốc",
    clueEn: "Rice belongs to this food group together with tubers.",
    clueVi: "Gạo thuộc nhóm thức ăn này cùng với các loại củ.",
  },
];

export const ALLOWED_WORD_HUNT_DIRS: ReadonlyArray<{ dr: number; dc: number }> = [
  { dr: 0, dc: 1 }, // right
  { dr: 1, dc: 0 }, // down
  { dr: 1, dc: -1 }, // diagonally down-left
  { dr: 1, dc: 1 }, // diagonally down-right
];

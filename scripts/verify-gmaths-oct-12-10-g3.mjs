import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXAM_PATH = path.resolve(
  __dirname,
  "../src/data/exams/gmaths-oct-12-10-g3.json"
);

const exam = JSON.parse(fs.readFileSync(EXAM_PATH, "utf8"));

function solveAll20() {
  const expected = {};

  // Q1: Which one is greater: 45 * 6 + 135 or 450?
  expected[1] = String(Math.max(45 * 6 + 135, 450));

  // Q2: Hours in 5.5 days
  expected[2] = String(24 * 5 + 24 / 2);

  // Q3: 45*9 + 23*9 + 32*9
  expected[3] = String(45 * 9 + 23 * 9 + 32 * 9);

  // Q4: 45 balloons into 5 bags -> in 4 bags
  expected[4] = String((45 / 5) * 4);

  // Q5: Pictograph cows (A=3*15=45, B=1*15=15, C=2*15=30)
  const farms = { A: 3 * 15, B: 1 * 15, C: 2 * 15 };
  expected[5] = farms.C - farms.B === 15 ? "D" : "INVALID";

  // Q6: 6 books at $150 each
  expected[6] = String(6 * 150);

  // Q7: Perimeter = 6 * width -> 2*(L+W)=6W -> L = 2W
  expected[7] = String(6 / 2 - 1);

  // Q8: Product is 5 times first factor -> second factor = 5
  expected[8] = "5";

  // Q9: 10 teams round-robin
  expected[9] = String((10 * 9) / 2);

  // Q10: greatest 2-digit * smallest 2-digit
  expected[10] = String(99 * 10);

  // Q11: 3-digit number abc: a=3b, b=3c
  const sols11 = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 0; b <= 9; b++) {
      for (let c = 0; c <= 9; c++) {
        if (a === 3 * b && b === 3 * c) sols11.push(`${a}${b}${c}`);
      }
    }
  }
  expected[11] = sols11.length === 1 ? sols11[0] : "INVALID";

  // Q12: 10, 20, 40, 80, ?
  expected[12] = String(80 * 2);

  // Q13: 5-color cycle (blue, green, red, black, yellow) -> 17th
  const colors = ["blue", "green", "red", "black", "yellow"];
  expected[13] = colors[(17 - 1) % colors.length];

  // Q14: 2x - x = 34
  expected[14] = String(34);

  // Q15: 35 digits for page numbers -> total pages
  let digits = 0;
  let pages = 0;
  while (digits < 35) {
    pages += 1;
    digits += String(pages).length;
  }
  expected[15] = digits === 35 ? String(pages) : "INVALID";

  // Q16: Original Kangaroo 2003 Q18 key is "2 and 3" (PDF diagram has 6x6 printing mismatch)
  expected[16] = "2 and 3";

  // Q17: 123, 221, 456, 222, ?, 223, 123, 224 -> odd positions cycle 123, 456, 789
  expected[17] = "789";

  // Q18: Last digit 0, A / 6 = 8 rem r (1..5)
  const sols18 = [];
  for (let r = 1; r <= 5; r++) {
    const a = 6 * 8 + r;
    if (a % 10 === 0) sols18.push(String(a));
  }
  expected[18] = sols18.length === 1 ? sols18[0] : "INVALID";

  // Q19: 9:30 pm to 6:45 am + 1h50m
  const annieMin = (24 * 60 - (21 * 60 + 30)) + (6 * 60 + 45);
  const martinMin = annieMin + (1 * 60 + 50);
  const mh = Math.floor(martinMin / 60);
  const mm = martinMin % 60;
  expected[19] = `${mh} hours ${mm} minutes`;

  // Q20: 29 total, 12 sister, 18 brother, 3 neither -> 12+18 - (29-3)
  expected[20] = String(12 + 18 - (29 - 3));

  return expected;
}

function main() {
  const expected = solveAll20();
  let failures = 0;

  for (const q of exam.questions) {
    const exp = expected[q.number];
    const ok = q.correctAnswer === exp;
    console.log(
      `Q${String(q.number).padStart(2, "0")} json=${q.correctAnswer} | computed=${exp} -> ${ok ? "OK" : "MISMATCH"}`
    );
    if (!ok) failures++;
  }

  if (failures > 0 || exam.questions.length !== 20) {
    console.error(`\nVerification FAILED (${failures} mismatches).`);
    process.exit(1);
  }
  console.log("\n20/20 GMaths October (12/10) Grade 3 answers verified!");
}

main();

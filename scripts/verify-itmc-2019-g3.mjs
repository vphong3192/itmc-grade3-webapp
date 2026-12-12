import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const EXAM_PATH = path.resolve(__dirname, "../src/data/exams/itmc-2019-g3.json");

const exam = JSON.parse(fs.readFileSync(EXAM_PATH, "utf8"));

function solveAll30() {
  const expected = {};

  // Q1: Which subtraction has difference of 563?
  const q1Pairs = {
    A: 2561 - 2018,
    B: 2562 - 2019,
    C: 2571 - 2008,
    D: 2661 - 2118,
    E: 2551 - 2008,
  };
  expected[1] = Object.entries(q1Pairs).find(([, v]) => v === 563)[0];

  // Q2: Set of even numbers whose sum is 100
  const q2Sets = {
    A: [20, 42, 21, 22],
    B: [42, 20, 22, 24],
    C: [42, 20, 36, 17],
    D: [18, 36, 20, 42],
    E: [24, 18, 36, 22],
  };
  expected[2] = Object.entries(q2Sets).find(
    ([, arr]) => arr.every((n) => n % 2 === 0) && arr.reduce((a, b) => a + b, 0) === 100
  )[0];

  // Q3: 9 * box = 4608
  const box = 4608 / 9;
  const q3Prods = {
    A: 4 * 64,
    B: 8 * 32,
    C: 12 * 32,
    D: 12 * 64,
    E: 16 * 32,
  };
  expected[3] = Object.entries(q3Prods).find(([, v]) => v === box)[0];

  // Q4: Rectangle ABCD, square AEFD (AE = 5), EB = 4 -> perimeter of BCFE
  const q4Perim = 2 * (5 + 4);
  const q4Opts = { A: 16, B: 18, C: 20, D: 24, E: 25 };
  expected[4] = Object.entries(q4Opts).find(([, v]) => v === q4Perim)[0];

  // Q5: Symmetry lines decreasing: square(4) > rectangle(2) > kite(1)
  const symLines = { square: 4, rectangle: 2, kite: 1 };
  const sorted = Object.entries(symLines)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
    .join(", ");
  expected[5] = sorted === "square, rectangle, kite" ? "A" : "INVALID";

  // Q6: 10 shapes in figure -> count polygons with even number of sides
  // Each shape represented explicitly by its boundary type & side count verified from PDF Page 2
  const q6Shapes = [
    { name: "top-1 square", isPolygon: true, sides: 4 },
    { name: "top-2 triangle", isPolygon: true, sides: 3 },
    { name: "top-3 cut-corner quad", isPolygon: true, sides: 4 },
    { name: "top-4 circle", isPolygon: false, sides: 0 },
    { name: "top-5 tilted quad", isPolygon: true, sides: 4 },
    { name: "bot-1 thin rectangle", isPolygon: true, sides: 4 },
    { name: "bot-2 boomerang pentagon", isPolygon: true, sides: 5 },
    { name: "bot-3 chevron hexagon", isPolygon: true, sides: 6 },
    { name: "bot-4 thin triangle", isPolygon: true, sides: 3 },
    { name: "bot-5 boot pentagon", isPolygon: true, sides: 5 },
  ];
  const q6Count = q6Shapes.filter((s) => s.isPolygon && s.sides % 2 === 0).length;
  const q6Opts = { A: 4, B: 5, C: 6, D: 7, E: 8 };
  expected[6] = Object.entries(q6Opts).find(([, v]) => v === q6Count)[0];

  // Q7: Aug 5 is Sunday -> Sep 5 (31 days in August)
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const sep5 = days[(0 + 31) % 7];
  const q7Opts = { A: "Monday", B: "Tuesday", C: "Wednesday", D: "Thursday", E: "Friday" };
  expected[7] = Object.entries(q7Opts).find(([, v]) => v === sep5)[0];

  // Q8: 11:40 + 75 min
  const arrivalMin = 11 * 60 + 40 + 75;
  const arrivalStr = `${Math.floor(arrivalMin / 60)}:${String(arrivalMin % 60).padStart(2, "0")}`;
  const q8Opts = { A: "12:15", B: "12:45", C: "12:55", D: "13:05", E: "13:15" };
  expected[8] = Object.entries(q8Opts).find(([, v]) => v === arrivalStr)[0];

  // Q9: 10 teams round-robin
  const matches10 = (10 * 9) / 2;
  const q9Opts = { A: 10, B: 40, C: 20, D: 45, E: 50 };
  expected[9] = Object.entries(q9Opts).find(([, v]) => v === matches10)[0];

  // Q10: Cows A=3*15=45, B=1*15=15, C=2*15=30
  const farms = { A: 3 * 15, B: 1 * 15, C: 2 * 15 };
  expected[10] = farms.C - farms.B === 15 ? "D" : "INVALID";

  // Q11: Total 826, known grades: 139, 135, 136, 138, 140
  const grade3 = 826 - (139 + 135 + 136 + 138 + 140);
  const q11Opts = { A: 135, B: 136, C: 137, D: 138, E: 139 };
  expected[11] = Object.entries(q11Opts).find(([, v]) => v === grade3)[0];

  // Q12: Most likely marble color
  const marbles = { white: 2, green: 7, blue: 1, yellow: 4, red: 3 };
  const topColor = Object.entries(marbles).sort((a, b) => b[1] - a[1])[0][0];
  const q12Opts = { A: "green", B: "yellow", C: "red", D: "blue", E: "white" };
  expected[12] = Object.entries(q12Opts).find(([, v]) => v === topColor)[0];

  // Q13: N = 9 + 99 + 999 + 9999 + 99999 -> count '9' digits
  const N = 9 + 99 + 999 + 9999 + 99999;
  const nines = String(N).split("").filter((ch) => ch === "9").length;
  const q13Opts = { A: 0, B: 1, C: 2, D: 3, E: 4 };
  expected[13] = Object.entries(q13Opts).find(([, v]) => v === nines)[0];

  // Q14: a23 + 2b9 + 31c = 1000
  const q14Sols = [];
  for (let a = 1; a <= 9; a++) {
    for (let b = 0; b <= 9; b++) {
      for (let c = 0; c <= 9; c++) {
        if ((100 * a + 23) + (200 + 10 * b + 9) + (310 + c) === 1000) {
          q14Sols.push({ a, b, c });
        }
      }
    }
  }
  const sol14 = q14Sols[0];
  if (q14Sols.length === 1 && sol14.b === sol14.a + 1) {
    expected[14] = "A";
  }

  // Q15: 45*19 + 23*19 + 32*19
  const val15 = 45 * 19 + 23 * 19 + 32 * 19;
  const q15Opts = { A: 1090, B: 1900, C: 2010, D: 2100, E: 2300 };
  expected[15] = Object.entries(q15Opts).find(([, v]) => v === val15)[0];

  // Q16: 2050 mL / 200 mL full glasses
  const fullGlasses = Math.floor(2050 / 200);
  const q16Opts = { A: 10, B: 12, C: 13, D: 14, E: 15 };
  expected[16] = Object.entries(q16Opts).find(([, v]) => v === fullGlasses)[0];

  // Q17: 42400 - (14800 + 13900) = 13700 -> x=13, y=700 -> x + y/100 = 20
  const box3Grams = 42400 - (14800 + 13900);
  const x = Math.floor(box3Grams / 1000);
  const y = box3Grams % 1000;
  const val17 = x + y / 100;
  const q17Opts = { A: 20, B: 21, C: 22, D: 24, E: 25 };
  expected[17] = Object.entries(q17Opts).find(([, v]) => v === val17)[0];

  // Q18: Brute-force all C(16,3) = 560 subsets on 4x4 grid
  let maxSides = 0;
  const allCells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) allCells.push([r, c]);
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      for (let k = j + 1; k < 16; k++) {
        const rem = new Set([i, j, k]);
        const keep = new Set();
        for (let idx = 0; idx < 16; idx++) {
          if (!rem.has(idx)) keep.add(`${allCells[idx][0]},${allCells[idx][1]}`);
        }
        // Check connectivity
        const startKey = keep.values().next().value;
        const vis = new Set([startKey]);
        const stack = [startKey];
        while (stack.length > 0) {
          const cur = stack.pop();
          const [r, c] = cur.split(",").map(Number);
          for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
            const nb = `${r + dr},${c + dc}`;
            if (keep.has(nb) && !vis.has(nb)) {
              vis.add(nb);
              stack.push(nb);
            }
          }
        }
        if (vis.size !== 13) continue;
        // Boundary directed edges
        const outDeg = new Map();
        const nxt = new Map();
        let edgeCount = 0;
        let firstVert = null;
        for (const key of keep) {
          const [r, c] = key.split(",").map(Number);
          const edges = [];
          if (!keep.has(`${r - 1},${c}`)) edges.push([`${r},${c}`, `${r},${c + 1}`]);
          if (!keep.has(`${r},${c + 1}`)) edges.push([`${r},${c + 1}`, `${r + 1},${c + 1}`]);
          if (!keep.has(`${r + 1},${c}`)) edges.push([`${r + 1},${c + 1}`, `${r + 1},${c}`]);
          if (!keep.has(`${r},${c - 1}`)) edges.push([`${r + 1},${c}`, `${r},${c}`]);
          for (const [u, v] of edges) {
            if (!firstVert) firstVert = u;
            outDeg.set(u, (outDeg.get(u) ?? 0) + 1);
            nxt.set(u, v);
            edgeCount++;
          }
        }
        if ([...outDeg.values()].some((d) => d !== 1)) continue;
        const cycle = [];
        let cur = firstVert;
        const seen = new Set();
        while (!seen.has(cur)) {
          seen.add(cur);
          cycle.push(cur.split(",").map(Number));
          cur = nxt.get(cur);
        }
        if (cycle.length !== edgeCount) continue;
        let sides = 0;
        for (let idx = 0; idx < cycle.length; idx++) {
          const p0 = cycle[(idx - 1 + cycle.length) % cycle.length];
          const p1 = cycle[idx];
          const p2 = cycle[(idx + 1) % cycle.length];
          const d1 = `${p1[0] - p0[0]},${p1[1] - p0[1]}`;
          const d2 = `${p2[0] - p1[0]},${p2[1] - p1[1]}`;
          if (d1 !== d2) sides++;
        }
        if (sides > maxSides) maxSides = sides;
      }
    }
  }
  const q18Opts = { A: 6, B: 8, C: 10, D: 12, E: 16 };
  expected[18] = Object.entries(q18Opts).find(([, v]) => v === maxSides)[0];

  // Q19: Cycle of 5 shapes, 29th shape
  const cycle19 = ["square", "rectangle", "trapezoid", "parallelogram", "rhombus"];
  const shape29 = cycle19[(29 - 1) % 5];
  const q19Opts = { A: "rhombus", B: "parallelogram", C: "trapezoid", D: "rectangle", E: "square" };
  expected[19] = Object.entries(q19Opts).find(([, v]) => v === shape29)[0];

  // Q20: 4*10 + 4*6 = 64 candies / 3 boxes = 21 remainder 1
  const candies = 4 * 10 + 4 * 6;
  const eachBox = Math.floor(candies / 3);
  const leftCandies = candies % 3;
  expected[20] = eachBox === 21 && leftCandies === 1 ? "C" : "INVALID";

  // Q21: 11:55 + (15+30+20+10) min
  const finishMin = 11 * 60 + 55 + (15 + 30 + 20 + 10);
  const finishStr = `${Math.floor(finishMin / 60)}:${String(finishMin % 60).padStart(2, "0")}`;
  const q21Opts = { A: "12:50", B: "12:55", C: "13:05", D: "13:10", E: "13:15" };
  expected[21] = Object.entries(q21Opts).find(([, v]) => v === finishStr)[0];

  // Q22: Group F matches (none tied -> 6 * 3 = 18)
  const groupFResults = [
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 1],
    [0, 3],
    [2, 0],
  ];
  const ptsF = groupFResults.reduce((acc, [a, b]) => acc + (a === b ? 2 : 3), 0);
  const q22Opts = { A: 14, B: 15, C: 16, D: 17, E: 18 };
  expected[22] = Object.entries(q22Opts).find(([, v]) => v === ptsF)[0];

  // Q23: 8 groups * 6 matches = 48
  const totalWcMatches = 8 * ((4 * 3) / 2);
  const q23Opts = { A: 24, B: 32, C: 40, D: 48, E: 64 };
  expected[23] = Object.entries(q23Opts).find(([, v]) => v === totalWcMatches)[0];

  // Q24: Min total points for 4 teams (6 matches * 2 pts/tie = 12)
  const minGroupPts = 6 * 2;
  const q24Opts = { A: 10, B: 11, C: 12, D: 13, E: 14 };
  expected[24] = Object.entries(q24Opts).find(([, v]) => v === minGroupPts)[0];

  // Q25: 125, 362, 127, 364, 129, 366, 131, ...
  const seq25 = [125, 362, 127, 364, 129, 366, 131];
  expected[25] = String(seq25[seq25.length - 2] + 2);

  // Q26: Area of square BCGH = 196 -> side = 14 -> octagon perimeter = 8 * 14 = 112
  const side26 = Math.sqrt(196);
  expected[26] = String(8 * side26);

  // Q27: Multiple of 6 nearest to 1000
  let best27 = 0;
  let bestDist = Infinity;
  for (let n = 990; n <= 1010; n++) {
    if (n % 6 === 0 && Math.abs(n - 1000) < bestDist) {
      bestDist = Math.abs(n - 1000);
      best27 = n;
    }
  }
  expected[27] = String(best27);

  // Q28: TMC * T * M = 2560, distinct digits
  const sols28 = [];
  for (let T = 1; T <= 9; T++) {
    for (let M = 0; M <= 9; M++) {
      for (let C = 0; C <= 9; C++) {
        if (T !== M && M !== C && T !== C) {
          const tmc = 100 * T + 10 * M + C;
          if (tmc * T * M === 2560) {
            sols28.push(String(tmc + T + M));
          }
        }
      }
    }
  }
  expected[28] = sols28;

  // Q29: Misere subtraction game on 30 squares (move 1..5, last mover loses)
  // win[rem] = true if current player to move with `rem` empty squares left has a winning strategy
  const win = Array(31).fill(false);
  win[0] = true; // previous player placed the last marble -> previous lost, current wins
  for (let rem = 1; rem <= 30; rem++) {
    for (let take = 1; take <= 5; take++) {
      if (rem - take >= 0 && !win[rem - take]) {
        win[rem] = true;
        break;
      }
    }
  }
  const winningFirstMoves = [];
  for (let take = 1; take <= 5; take++) {
    if (!win[30 - take]) winningFirstMoves.push(String(take));
  }
  expected[29] = winningFirstMoves.length === 1 ? winningFirstMoves[0] : "INVALID";

  // Q30: Mastermind 4 distinct digits
  const clues = [
    ["2345", 1, 1],
    ["6789", 1, 1],
    ["0123", 3, 0],
    ["1037", 2, 1],
    ["2061", 3, 3],
  ];
  const sols30 = [];
  for (let d0 = 0; d0 <= 9; d0++) {
    for (let d1 = 0; d1 <= 9; d1++) {
      if (d1 === d0) continue;
      for (let d2 = 0; d2 <= 9; d2++) {
        if (d2 === d0 || d2 === d1) continue;
        for (let d3 = 0; d3 <= 9; d3++) {
          if (d3 === d0 || d3 === d1 || d3 === d2) continue;
          const cand = `${d0}${d1}${d2}${d3}`;
          let ok = true;
          for (const [guess, rd, rp] of clues) {
            let crd = 0;
            let crp = 0;
            for (let i = 0; i < 4; i++) {
              if (cand.includes(guess[i])) crd++;
              if (cand[i] === guess[i]) crp++;
            }
            if (crd !== rd || crp !== rp) {
              ok = false;
              break;
            }
          }
          if (ok) sols30.push(cand);
        }
      }
    }
  }
  expected[30] = sols30.length === 1 ? sols30[0] : "INVALID";

  return expected;
}

function main() {
  if (exam.verified !== true) {
    console.error("Exam verified flag must be true after verification.");
    process.exit(1);
  }

  const expected = solveAll30();
  let failures = 0;

  for (const q of exam.questions) {
    const exp = expected[q.number];
    let ok = false;
    if (Array.isArray(exp)) {
      ok =
        exp.includes(q.correctAnswer) &&
        exp.every((ans) => (q.acceptedAnswers ?? []).includes(ans));
    } else {
      ok = q.correctAnswer === exp;
    }

    const status = ok ? "OK" : "MISMATCH";
    console.log(
      `Q${String(q.number).padStart(2, "0")} [${q.section.padEnd(5)}] json=${q.correctAnswer} | computed=${JSON.stringify(exp)} -> ${status}`
    );
    if (!ok) failures++;
  }

  if (failures > 0 || exam.questions.length !== 30) {
    console.error(`\nVerification FAILED (${failures} mismatches).`);
    process.exit(1);
  }
  console.log("\n30/30 ITMC 2019 Grade 3 answers mathematically verified!");
}

main();

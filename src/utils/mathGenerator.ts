import { DifficultyLevel, MathOperation, MathQuestion } from '../types/game';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNum(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

function buildOptions(correct: number, candidates: number[]): { options: number[]; correctIndex: number } {
  const unique = new Set<number>([correct]);
  for (const c of candidates) {
    if (unique.size >= 4) break;
    if (Number.isFinite(c) && Number.isInteger(c)) {
      unique.add(c);
    }
  }
  let offset = 1;
  while (unique.size < 4) {
    const sign = offset % 2 === 0 ? 1 : -1;
    unique.add(correct + sign * Math.ceil(offset / 2) * (Math.abs(correct) > 20 ? 2 : 1));
    offset++;
  }

  const arr = Array.from(unique);
  // Fisher-Yates shuffle
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return {
    options: arr,
    correctIndex: arr.indexOf(correct),
  };
}

let questionCounter = 0;

export function generateIntegerQuestion(level: DifficultyLevel): MathQuestion {
  questionCounter += 1;
  const id = `q-${Date.now()}-${questionCounter}`;

  let expression = '';
  let correctValue = 0;
  let explanation = '';
  let operation: MathOperation = '+';
  let distractors: number[] = [];

  if (level === 'mudah') {
    // Penjumlahan & pengurangan bilangan bulat (-15 s/d 15)
    const isAdd = Math.random() < 0.55;
    let a = randInt(-14, 15);
    let b = randInt(-14, 15);
    if (a >= 0 && b >= 0) {
      // Pastikan sering melibatkan bilangan negatif agar sesuai topik Bilangan Bulat
      if (Math.random() < 0.75) a = -randInt(2, 12);
    }
    if (isAdd) {
      operation = '+';
      correctValue = a + b;
      expression = `${formatNum(a)} + ${formatNum(b)}`;
      distractors = [
        -(a + b),
        a - b,
        b - a,
        Math.abs(a) + Math.abs(b),
        -(Math.abs(a) + Math.abs(b)),
        correctValue + 2,
        correctValue - 2,
      ];
      explanation = `${formatNum(a)} + ${formatNum(b)} = ${correctValue}`;
    } else {
      operation = '-';
      correctValue = a - b;
      expression = `${formatNum(a)} - ${formatNum(b)}`;
      distractors = [
        a + b,
        b - a,
        -correctValue,
        -(Math.abs(a) - Math.abs(b)),
        correctValue + 2,
        correctValue - 2,
      ];
      explanation =
        b < 0
          ? `${formatNum(a)} - ${formatNum(b)} = ${a} + ${Math.abs(b)} = ${correctValue}`
          : `${formatNum(a)} - ${b} = ${correctValue}`;
    }
  } else if (level === 'sedang') {
    // Penjumlahan, pengurangan, dan perkalian bilangan bulat
    const roll = Math.random();
    if (roll < 0.48) {
      operation = '×';
      let a = randInt(-12, 12);
      let b = randInt(-9, 9);
      if (a === 0) a = -6;
      if (b === 0) b = 4;
      if (a > 0 && b > 0) a = -a;
      correctValue = a * b;
      expression = `${formatNum(a)} × ${formatNum(b)}`;
      distractors = [
        -correctValue,
        a + b,
        correctValue + Math.abs(a),
        correctValue - Math.abs(b),
        correctValue + 4,
      ];
      const ruleNote =
        a < 0 && b < 0
          ? 'negatif × negatif = positif'
          : 'positif × negatif = negatif';
      explanation = `${formatNum(a)} × ${formatNum(b)} = ${correctValue} (${ruleNote})`;
    } else if (roll < 0.74) {
      // Operasi 3 suku penjumlahan/pengurangan
      operation = '+';
      const a = randInt(-15, 15);
      const b = randInt(-12, 12);
      const c = randInt(-10, 10);
      correctValue = a + b - c;
      expression = `${formatNum(a)} + ${formatNum(b)} - ${formatNum(c)}`;
      distractors = [a + b + c, a - b - c, -correctValue, correctValue + 3, correctValue - 3];
      explanation = `(${a + b}) - ${formatNum(c)} = ${correctValue}`;
    } else {
      operation = '-';
      const a = randInt(-25, 25);
      const b = randInt(-25, -3);
      correctValue = a - b;
      expression = `${formatNum(a)} - ${formatNum(b)}`;
      distractors = [a + b, -correctValue, b - a, correctValue + 4, correctValue - 4];
      explanation = `${formatNum(a)} - ${formatNum(b)} = ${a} + ${Math.abs(b)} = ${correctValue}`;
    }
  } else {
    // Sulit: Penjumlahan, pengurangan, perkalian & pembagian bilangan bulat (serta operasi campuran)
    const roll = Math.random();
    if (roll < 0.42) {
      operation = '÷';
      let divisor = randInt(-12, 12);
      if (divisor === 0 || divisor === 1 || divisor === -1) divisor = -6;
      let quotient = randInt(-12, 12);
      if (quotient === 0) quotient = 7;
      if (divisor > 0 && quotient > 0) divisor = -divisor;
      const dividend = divisor * quotient;
      correctValue = quotient;
      expression = `${formatNum(dividend)} ÷ ${formatNum(divisor)}`;
      distractors = [
        -quotient,
        quotient + 2,
        quotient - 2,
        dividend + divisor,
        Math.round(quotient / 2) || 1,
      ];
      const ruleNote =
        dividend < 0 && divisor < 0
          ? 'negatif ÷ negatif = positif'
          : 'tanda berbeda hasilnya negatif';
      explanation = `${formatNum(dividend)} ÷ ${formatNum(divisor)} = ${correctValue} (${ruleNote})`;
    } else if (roll < 0.76) {
      // Operasi campuran: a × b + c (utamakan perkalian dulu)
      operation = 'campuran';
      let a = randInt(-9, 9);
      let b = randInt(-8, 8);
      if (a === 0) a = -4;
      if (b === 0) b = 5;
      const c = randInt(-15, 15);
      const prod = a * b;
      correctValue = prod + c;
      expression = `${formatNum(a)} × ${formatNum(b)} + ${formatNum(c)}`;
      distractors = [
        a * (b + c),
        -prod + c,
        prod - c,
        -correctValue,
        correctValue + 4,
      ];
      explanation = `Kerjakan kali dulu: (${prod}) + ${formatNum(c)} = ${correctValue}`;
    } else {
      // Pembagian + penjumlahan/pengurangan
      operation = 'campuran';
      let divisor = randInt(-9, 9);
      if (divisor === 0 || Math.abs(divisor) === 1) divisor = -4;
      let quotient = randInt(-10, 10);
      if (quotient === 0) quotient = -6;
      const dividend = divisor * quotient;
      const c = randInt(-12, 12);
      correctValue = quotient - c;
      expression = `${formatNum(dividend)} ÷ ${formatNum(divisor)} - ${formatNum(c)}`;
      distractors = [
        quotient + c,
        -quotient - c,
        -correctValue,
        correctValue + 3,
        correctValue - 3,
      ];
      explanation = `Kerjakan bagi dulu: (${quotient}) - ${formatNum(c)} = ${correctValue}`;
    }
  }

  const { options, correctIndex } = buildOptions(correctValue, distractors);

  return {
    id,
    prompt: `Berapa hasil dari ${expression} ?`,
    expression,
    options,
    correctIndex,
    correctValue,
    explanation,
    operation,
  };
}

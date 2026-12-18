/* =========================================================================
   MATH DATA & PROCEDURAL QUESTION GENERATOR
   Procedurally generates unbounded non-repeating Grade 6 circumference questions
   ========================================================================= */

export const WESTERN_NAMES = [
  "Leo", "Emma", "Alex", "Oliver", "Sophia", "Jack", "Maya", "Lucas",
  "Ethan", "Chloe", "Noah", "Liam", "Harper", "Ava", "Mason", "Ella",
  "James", "Mia", "Logan", "Charlotte"
];

export const PRACTICE_WORLDS = [
  { id: 0, name: "Bicycle Wheel Kingdom", icon: "🚲", range: "Q1–10", difficulty: 1, object: "bicycle wheel", unit: "cm" },
  { id: 1, name: "Pizza Planet", icon: "🍕", range: "Q11–20", difficulty: 1, object: "pizza pie", unit: "cm" },
  { id: 2, name: "Clockwork Tower", icon: "🕰️", range: "Q21–30", difficulty: 2, object: "clockface", unit: "cm" },
  { id: 3, name: "Ferris Wheel Island", icon: "🎡", range: "Q31–40", difficulty: 2, object: "Ferris wheel", unit: "m" },
  { id: 4, name: "Track & Field Arena", icon: "🏃", range: "Q41–50", difficulty: 3, object: "circular track", unit: "m" },
  { id: 5, name: "Coin Vault", icon: "🪙", range: "Q51–60", difficulty: 3, object: "giant gold coin", unit: "mm" },
  { id: 6, name: "Sunken Plate Reef", icon: "🍽️", range: "Q61–70", difficulty: 3, object: "ceramic plate", unit: "cm" },
  { id: 7, name: "Flower Bed Garden", icon: "🌻", range: "Q71–80", difficulty: 4, object: "flower bed", unit: "m" },
  { id: 8, name: "Orbiting Satellites", icon: "🛰️", range: "Q81–90", difficulty: 4, object: "space station ring", unit: "km" },
  { id: 9, name: "Golden Medal Citadel", icon: "🥇", range: "Q91–100", difficulty: 4, object: "champion medal", unit: "cm" }
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function formatNum(val) {
  if (Number.isInteger(val)) return val.toString();
  return Number(val.toFixed(2)).toString();
}

/**
 * Generate a procedural question for a given world
 */
export function makeQuestion(worldIndex = 0) {
  const world = PRACTICE_WORLDS[worldIndex] || PRACTICE_WORLDS[0];
  const name = pick(WESTERN_NAMES);
  const diff = world.difficulty;
  const unit = world.unit;

  // 1. Choose Pi convention: 55% chance of 22/7 (with multiples of 7)
  const useFractionPi = Math.random() < 0.55;
  const piVal = useFractionPi ? 22 / 7 : 3.14;
  const piLabel = useFractionPi ? "take π = 22/7" : "take π = 3.14";

  // 2. Select base values
  let r, d;
  if (useFractionPi) {
    // Multiples of 7 for r or d
    const mult = randInt(1, 4 * diff);
    if (Math.random() < 0.5) {
      r = 7 * mult;
      d = 2 * r;
    } else {
      d = 7 * mult;
      r = d / 2;
    }
  } else {
    // General whole numbers or clean 0.5 decimals
    const base = randInt(2, 5 * diff + 3);
    r = Math.random() < 0.3 ? base + 0.5 : base;
    d = 2 * r;
  }

  const C = 2 * piVal * r;

  // 3. Determine available question archetypes for this difficulty tier
  const allowedArchetypes = ['r2c', 'd2c'];
  if (diff >= 2) allowedArchetypes.push('c2d', 'c2r');
  if (diff >= 3) allowedArchetypes.push('compare');
  if (diff >= 4) allowedArchetypes.push('rotation');

  const archetype = pick(allowedArchetypes);

  let prompt = "";
  let correctAnswer = 0;
  let correctLabel = "";
  let distractors = [];
  let diagramData = { radius: r, diameter: d, mode: 'radius' };

  switch (archetype) {
    case 'r2c': {
      prompt = `${name} is measuring a circular ${world.object}. Its radius is ${formatNum(r)} ${unit}. Find its circumference (${piLabel}).`;
      correctAnswer = C;
      correctLabel = `${formatNum(C)} ${unit}`;
      diagramData = { radius: r, diameter: d, mode: 'radius' };

      // Distractors based on common misconceptions:
      // 1. Forgetting to double radius: C_wrong = pi * r
      // 2. Area formula: pi * r^2
      // 3. Confusing diameter with circumference: 2 * r
      distractors.push(piVal * r);
      distractors.push(piVal * r * r);
      distractors.push(2 * r);
      distractors.push(C * 2);
      break;
    }

    case 'd2c': {
      prompt = `${name} has a circular ${world.object} with a diameter of ${formatNum(d)} ${unit}. Calculate the circumference around it (${piLabel}).`;
      correctAnswer = C;
      correctLabel = `${formatNum(C)} ${unit}`;
      diagramData = { radius: r, diameter: d, mode: 'diameter' };

      // Distractors:
      // 1. Doubling diameter by accident: 2 * pi * d
      // 2. Halving result: (pi * d) / 2
      // 3. Area formula using d: pi * d * d
      distractors.push(2 * piVal * d);
      distractors.push(C / 2);
      distractors.push(piVal * d * d);
      distractors.push(d + piVal);
      break;
    }

    case 'c2d': {
      prompt = `A circular ${world.object} has a measured circumference of ${formatNum(C)} ${unit}. What is its diameter? (${piLabel})`;
      correctAnswer = d;
      correctLabel = `${formatNum(d)} ${unit}`;
      diagramData = { radius: r, diameter: d, mode: 'find_d', circumference: C };

      // Distractors:
      // 1. Finding radius instead of diameter: r
      // 2. Multiplying by pi instead of dividing: C * pi
      // 3. Subtracting pi: C - pi
      distractors.push(r);
      distractors.push(C * piVal);
      distractors.push(d * 2);
      distractors.push(C / (2 * piVal));
      break;
    }

    case 'c2r': {
      prompt = `${name} knows the circumference of a circular ${world.object} is ${formatNum(C)} ${unit}. What is its radius? (${piLabel})`;
      correctAnswer = r;
      correctLabel = `${formatNum(r)} ${unit}`;
      diagramData = { radius: r, diameter: d, mode: 'find_r', circumference: C };

      // Distractors:
      // 1. Finding diameter instead of radius: d
      // 2. Forgetting to divide by 2: C / pi
      // 3. Multiplying radius by pi: r * pi
      distractors.push(d);
      distractors.push(C / piVal);
      distractors.push(r * 2);
      distractors.push(C * piVal);
      break;
    }

    case 'compare': {
      const r2 = r + randInt(2, 6);
      const C2 = 2 * piVal * r2;
      prompt = `${name} compares two circular ${world.object}s. Circle A has radius ${formatNum(r)} ${unit} (C = ${formatNum(C)} ${unit}). Circle B has radius ${formatNum(r2)} ${unit} (C = ${formatNum(C2)} ${unit}). Which circle has the greater circumference?`;
      correctAnswer = 2; // Circle B
      correctLabel = `Circle B (${formatNum(C2)} ${unit})`;
      diagramData = { radius: r, radius2: r2, mode: 'compare' };

      const options = [
        `Circle A (${formatNum(C)} ${unit})`,
        `Circle B (${formatNum(C2)} ${unit})`,
        `Both have equal circumference`,
        `Cannot be determined`
      ];

      return {
        world,
        name,
        prompt,
        correctIndex: 1,
        options,
        diagramData,
        piLabel,
        explanation: `Circle B has a larger radius (${r2} ${unit} vs ${r} ${unit}), so its circumference (${formatNum(C2)} ${unit}) is greater.`
      };
    }

    case 'rotation': {
      const rotations = randInt(3, 10);
      const totalDistance = C * rotations;
      prompt = `A ${world.object} with radius ${formatNum(r)} ${unit} completes ${rotations} full rotations. What total distance does it travel? (${piLabel})`;
      correctAnswer = totalDistance;
      correctLabel = `${formatNum(totalDistance)} ${unit}`;
      diagramData = { radius: r, diameter: d, mode: 'rotation', rotations };

      // Distractors:
      // 1. Multiplying diameter by rotations: d * rotations
      // 2. Just one rotation circumference: C
      // 3. Radius * rotations: r * rotations
      distractors.push(d * rotations);
      distractors.push(C);
      distractors.push(r * rotations);
      distractors.push(totalDistance * 2);
      break;
    }
  }

  // Deduplicate and build 4 distractor choices
  const uniqueDistractors = [];
  const correctValFormatted = formatNum(correctAnswer);

  for (const dVal of distractors) {
    const formatted = formatNum(dVal);
    if (
      formatted !== correctValFormatted &&
      !uniqueDistractors.includes(formatted) &&
      dVal > 0
    ) {
      uniqueDistractors.push(formatted);
    }
  }

  // Fill up to 3 distinct distractors if needed
  let fallbacks = [
    formatNum(correctAnswer * 1.5),
    formatNum(correctAnswer * 0.5),
    formatNum(correctAnswer + 10),
    formatNum(correctAnswer - 5)
  ];
  for (const fb of fallbacks) {
    if (uniqueDistractors.length >= 3) break;
    if (fb !== correctValFormatted && !uniqueDistractors.includes(fb) && Number(fb) > 0) {
      uniqueDistractors.push(fb);
    }
  }

  const rawOptions = [
    `${correctValFormatted} ${unit}`,
    `${uniqueDistractors[0]} ${unit}`,
    `${uniqueDistractors[1]} ${unit}`,
    `${uniqueDistractors[2]} ${unit}`
  ];

  // Fisher-Yates Shuffle options
  const shuffledOptions = [...rawOptions];
  let correctIndex = 0;
  const targetOption = rawOptions[0];

  for (let i = shuffledOptions.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledOptions[i], shuffledOptions[j]] = [shuffledOptions[j], shuffledOptions[i]];
  }
  correctIndex = shuffledOptions.indexOf(targetOption);

  return {
    world,
    name,
    prompt,
    correctIndex,
    options: shuffledOptions,
    diagramData,
    piLabel,
    explanation: `Circumference formula C = 2πr = πd gives ${formatNum(C)} ${unit}.`
  };
}

#!/usr/bin/env node
/**
 * Level curve validation script.
 * Same formula as src/services/levelUtils.ts: L(H) = 1 + 99 * (H/1000)^α, α = 0.65.
 * Run: node scripts/level-curve.mjs
 */
const ALPHA = 0.65;
const MAX_HOURS = 1000;
const MAX_LEVEL = 100;

function hoursToLevel(hours) {
  if (hours <= 0) return 1;
  if (hours >= MAX_HOURS) return MAX_LEVEL;
  const level = 1 + 99 * Math.pow(hours / MAX_HOURS, ALPHA);
  return Math.min(MAX_LEVEL, Math.floor(level));
}

function levelToHours(level) {
  if (level <= 1) return 0;
  if (level >= MAX_LEVEL) return MAX_HOURS;
  return MAX_HOURS * Math.pow((level - 1) / 99, 1 / ALPHA);
}

// Assert: exactly 1000 hours → Level 100
const levelAt1000 = hoursToLevel(1000);
if (levelAt1000 !== 100) {
  console.error(`FAIL: hoursToLevel(1000) = ${levelAt1000}, expected 100`);
  process.exit(1);
}
console.log("OK: hoursToLevel(1000) = 100\n");

// Table: level → hours required
console.log("Level → Hours required (levelToHours):");
const levels = [1, 2, 5, 10, 25, 50, 75, 100];
for (const L of levels) {
  const h = levelToHours(L);
  console.log(`  Level ${String(L).padStart(3)}  ${h.toFixed(2)} h`);
}

// Table: hours → level
console.log("\nHours → Level (hoursToLevel):");
const hoursSamples = [0, 10, 50, 100, 500, 1000];
for (const h of hoursSamples) {
  const L = hoursToLevel(h);
  console.log(`  ${String(h).padStart(4)} h  →  Level ${L}`);
}

// Full table: hours required to reach EACH level (1–100)
console.log("\n--- Hours to reach each level (1–100) ---");
console.log("Level | Hours required | Level | Hours required | Level | Hours required | Level | Hours required");
console.log("-".repeat(88));
const rows = [];
for (let L = 1; L <= MAX_LEVEL; L++) {
  const h = levelToHours(L);
  rows.push({ level: L, hours: h });
}
// Print 4 columns per row (levels 1–25, 26–50, 51–75, 76–100 in blocks of 25)
for (let i = 0; i < 25; i++) {
  const a = rows[i];
  const b = rows[i + 25];
  const c = rows[i + 50];
  const d = rows[i + 75];
  const line = [
    `${String(a.level).padStart(2)} | ${a.hours.toFixed(2).padStart(8)} h`,
    `${String(b.level).padStart(2)} | ${b.hours.toFixed(2).padStart(8)} h`,
    `${String(c.level).padStart(2)} | ${c.hours.toFixed(2).padStart(8)} h`,
    `${String(d.level).padStart(2)} | ${d.hours.toFixed(2).padStart(8)} h`,
  ].join(" | ");
  console.log(line);
}

console.log("\nValidation complete.");

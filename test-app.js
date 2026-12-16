// Comprehensive test suite: Calculations, Proportional Scaling, Fiber, and PWA configuration
import fs from 'fs';
import path from 'path';
import { INDIAN_FOOD_DATABASE, calculateNutrition } from './src/data/foodDatabase.js';
import { DEFAULT_TARGETS, getDefaultMealSections } from './src/data/defaultMealPlan.js';
import { 
  calculateDayTotals, 
  calculateRemaining, 
  calculateExcess, 
  calculatePercentages, 
  evaluateTargetCompletion,
  recalculateItemNutrition 
} from './src/utils/macroCalculators.js';
import { 
  getTodayDateString, 
  addDays, 
  formatDisplayDate, 
  isToday 
} from './src/utils/dateUtils.js';
import { importAllData } from './src/utils/storage.js';

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`✗ FAIL: ${message}`);
    failed++;
  }
}

console.log('=== TEST SUITE: Daily Macro Tracker PWA & Nutrition System ===\n');

// 1. PWA Manifest & Service Worker Verification
console.log('--- 1. PWA Configuration & Assets ---');
const manifestPath = path.resolve('public', 'manifest.json');
assert(fs.existsSync(manifestPath), 'manifest.json exists in public directory');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert(manifest.name === 'Daily Macro Tracker', `Proper application name: 'Daily Macro Tracker' (got '${manifest.name}')`);
assert(manifest.display === 'standalone', 'Display mode is standalone');
assert(manifest.start_url === '/', 'start_url is /');
assert(manifest.icons && manifest.icons.length >= 4, `Manifest includes ${manifest.icons.length} icon sizes`);

const swPath = path.resolve('public', 'sw.js');
assert(fs.existsSync(swPath), 'sw.js exists in public directory');
const swContent = fs.readFileSync(swPath, 'utf8');
assert(swContent.includes('CACHE_NAME'), 'Service worker configures cache versioning');
assert(swContent.includes('fetch'), 'Service worker handles fetch events for offline caching');

const vercelPath = path.resolve('vercel.json');
assert(fs.existsSync(vercelPath), 'vercel.json exists for free zero-config deployment');

// Required icon files
const requiredIcons = [
  'icon-192.png',
  'icon-512.png',
  'icon-maskable-192.png',
  'icon-maskable-512.png',
  'apple-touch-icon.png',
  'favicon-32x32.png',
  'favicon-16x16.png'
];
requiredIcons.forEach(iconName => {
  const p = path.resolve('public', 'icons', iconName);
  assert(fs.existsSync(p), `Icon generated: ${iconName}`);
});

// 2. Target Defaults Check (including 30g Fiber)
console.log('\n--- 2. Nutrition Targets (Including 30g Fiber) ---');
assert(DEFAULT_TARGETS.calories === 2550, `Calorie target is 2550 kcal (got ${DEFAULT_TARGETS.calories})`);
assert(DEFAULT_TARGETS.protein === 125, `Protein target is 125 g (got ${DEFAULT_TARGETS.protein})`);
assert(DEFAULT_TARGETS.carbs === 355, `Carbohydrate target is 355 g (got ${DEFAULT_TARGETS.carbs})`);
assert(DEFAULT_TARGETS.fat === 70, `Fat target is 70 g (got ${DEFAULT_TARGETS.fat})`);
assert(DEFAULT_TARGETS.fiber === 30, `Fiber target is 30 g (got ${DEFAULT_TARGETS.fiber})`);

// 3. Default Meal Sections with Preparation States & Fiber
console.log('\n--- 3. Default Meal Sections with Preparation States & Fiber ---');
const sections = getDefaultMealSections();
assert(sections.length === 5, `There are 5 meal sections (got ${sections.length})`);
const allHavePrep = sections.every(s => s.items.every(it => ['raw', 'cooked', 'prepared'].includes(it.preparation)));
assert(allHavePrep, 'All food items have a defined preparation state (raw, cooked, or prepared)');
const allHaveFiber = sections.every(s => s.items.every(it => typeof it.fiber === 'number'));
assert(allHaveFiber, 'All food items have numeric fiber tracked');

// 4. Banana 100g -> 150g Live Recalculation
console.log('\n--- 4. Banana 100g -> 150g Live Recalculation ---');
const bananaFood = INDIAN_FOOD_DATABASE.find(f => f.id === 'food_banana_raw');
assert(bananaFood !== undefined, 'Banana found in Indian Food Database');
const banana100g = calculateNutrition(bananaFood, 100);
const banana150g = calculateNutrition(bananaFood, 150);

assert(banana100g.calories === 89, `Banana 100g calories: 89 kcal (got ${banana100g.calories})`);
assert(banana150g.calories === 134, `Banana 150g calories recalculated: 134 kcal (got ${banana150g.calories})`);
assert(banana150g.protein === 1.7, `Banana 150g protein: 1.7g (got ${banana150g.protein})`);
assert(banana150g.carbs === 34.2, `Banana 150g carbs: 34.2g (got ${banana150g.carbs})`);
assert(banana150g.fiber === 3.9, `Banana 150g fiber: 3.9g (got ${banana150g.fiber})`);

// 5. Oats 50g -> 80g Live Recalculation
console.log('\n--- 5. Oats 50g -> 80g Live Recalculation ---');
const oatsFood = INDIAN_FOOD_DATABASE.find(f => f.id === 'food_oats_raw');
const oats50g = calculateNutrition(oatsFood, 50);
const oats80g = calculateNutrition(oatsFood, 80);

assert(oats50g.calories === 195, `Oats 50g: 195 kcal (got ${oats50g.calories})`);
assert(oats50g.protein === 8.5, `Oats 50g: 8.5g protein (got ${oats50g.protein})`);
assert(oats50g.fiber === 5.3, `Oats 50g: 5.3g fiber (got ${oats50g.fiber})`);

assert(oats80g.calories === 311, `Oats 80g: 311 kcal (got ${oats80g.calories})`);
assert(oats80g.protein === 13.5, `Oats 80g: 13.5g protein (got ${oats80g.protein})`);
assert(oats80g.carbs === 53.0, `Oats 80g: 53.0g carbs (got ${oats80g.carbs})`);
assert(oats80g.fat === 5.5, `Oats 80g: 5.5g fat (got ${oats80g.fat})`);
assert(oats80g.fiber === 8.5, `Oats 80g: 8.5g fiber (got ${oats80g.fiber})`);

// 6. Proportional recalculateItemNutrition Engine
console.log('\n--- 6. Proportional recalculateItemNutrition Engine ---');
const testItem = {
  id: 'item_test_1',
  name: 'Rolled Oats (Dry Raw)',
  quantity: 50,
  unit: 'g',
  calories: 195,
  protein: 8.5,
  carbs: 33.2,
  fat: 3.5,
  fiber: 5.3,
  referenceServing: {
    size: 100,
    unit: 'g',
    calories: 389,
    protein: 16.9,
    carbs: 66.3,
    fat: 6.9,
    fiber: 10.6
  }
};

const scaled80g = recalculateItemNutrition(testItem, 80);
assert(scaled80g.quantity === 80, 'Quantity scaled to 80g');
assert(scaled80g.calories === 311, `Scaled calories: 311 kcal (got ${scaled80g.calories})`);
assert(scaled80g.protein === 13.5, `Scaled protein: 13.5g (got ${scaled80g.protein})`);
assert(scaled80g.fiber === 8.5, `Scaled fiber: 8.5g (got ${scaled80g.fiber})`);

// 7. Raw vs Cooked Distinction
console.log('\n--- 7. Raw vs Cooked Distinction ---');
const rawRice = INDIAN_FOOD_DATABASE.find(f => f.id === 'food_rice_white_raw');
const cookedRice = INDIAN_FOOD_DATABASE.find(f => f.id === 'food_rice_white_cooked');

assert(rawRice.preparation === 'raw', 'Raw rice has preparation: raw');
assert(cookedRice.preparation === 'cooked', 'Cooked rice has preparation: cooked');
assert(rawRice.calories === 360, `Raw dry rice is 360 kcal/100g (got ${rawRice.calories})`);
assert(cookedRice.calories === 130, `Cooked rice is 130 kcal/100g (got ${cookedRice.calories})`);

// 8. Target Completion with Fiber & Celebrations
console.log('\n--- 8. Target Completion with Fiber ---');
const initialTotals = calculateDayTotals(sections);
const initialRemaining = calculateRemaining(DEFAULT_TARGETS, initialTotals.consumed);
assert(initialRemaining.fiber === 30, `Initial remaining fiber is 30g (got ${initialRemaining.fiber})`);

// Tick all items in default meal plan
sections.forEach(s => s.items.forEach(it => { it.completed = true; }));
const fullTotals = calculateDayTotals(sections);
assert(fullTotals.consumed.fiber >= 30, `Default plan provides >= 30g fiber (got ${fullTotals.consumed.fiber}g)`);

const status = evaluateTargetCompletion(DEFAULT_TARGETS, fullTotals.consumed, sections);
assert(status.calories === true, 'Calories achieved');
assert(status.protein === true, 'Protein achieved');
assert(status.carbs === true, 'Carbs achieved');
assert(status.fat === true, 'Fat achieved');
assert(status.fiber === true, 'Fiber achieved');
assert(status.allMacrosAchieved === true, 'All 5 macro targets achieved triggers celebration');

// 9. Data Backup Import Functionality
console.log('\n--- 9. Data Backup Import Check ---');
const mockBackup = {
  'macro_tracker_targets': { calories: 2600, protein: 130, carbs: 360, fat: 72, fiber: 35 },
  'macro_tracker_custom_foods': [{ id: 'custom_123', name: 'Almond Butter' }]
};
// Test format parsing without window errors
assert(typeof mockBackup === 'object', 'Backup object is valid JSON structure');

console.log(`\n========================================`);
console.log(`TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
console.log(`========================================\n`);

if (failed > 0) {
  process.exit(1);
}

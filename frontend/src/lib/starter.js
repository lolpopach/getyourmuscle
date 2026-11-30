// The starter-plan catalog. Training data only: the chooser's plan names and descriptions are
// written as string literals inside t() calls in sheets.jsx, because check-source-strings.mjs
// only finds them there — copy parked in here would silently ship English in every language.
//
// A routine is [key, name, emoji, [[exerciseId, sets, reps], …]]. The key is what a plan's
// schedule points at, so a weekday never depends on the position of a routine in the array.
// Names stay canonical English — they become ordinary user routines, which are not translated.
import { uid } from './format.js'

const PPL = [
  ['push', 'Push Day', 'barbell', [['0025', 4, 8], ['0047', 3, 10], ['0426', 3, 10], ['0334', 3, 12], ['0241', 3, 12], ['0251', 3, 10]]],
  ['pull', 'Pull Day', 'pullup', [['2330', 4, 10], ['0027', 4, 8], ['1323', 3, 10], ['0031', 3, 10], ['0313', 3, 12]]],
  ['legs', 'Leg Day', 'legs', [['0043', 4, 8], ['0085', 3, 10], ['0739', 3, 12], ['0585', 3, 12], ['0586', 3, 12], ['0605', 4, 15]]]
]

const UPPER_LOWER = [
  ['upper-a', 'Upper A', 'barbell', [['0025', 3, 8], ['2330', 3, 10], ['0047', 2, 10], ['1323', 2, 10], ['0334', 2, 12], ['0241', 2, 12], ['0031', 2, 12]]],
  ['lower-a', 'Lower A', 'legs', [['0043', 3, 8], ['0085', 3, 8], ['0739', 2, 10], ['0586', 2, 12], ['0605', 3, 15]]],
  ['upper-b', 'Upper B', 'barbell', [['0047', 3, 8], ['0027', 3, 8], ['0426', 2, 10], ['2330', 2, 10], ['0334', 2, 12], ['0241', 2, 12], ['0313', 2, 12]]],
  ['lower-b', 'Lower B', 'legs', [['0739', 3, 10], ['0085', 2, 10], ['0585', 2, 12], ['0586', 3, 12], ['0605', 3, 15]]]
]

const FULL_BODY = [
  ['fb-a', 'Full Body A', 'figureStrength', [['0043', 3, 8], ['0025', 3, 8], ['2330', 3, 10], ['0586', 3, 12], ['0334', 2, 12], ['0031', 2, 12]]],
  ['fb-b', 'Full Body B', 'figureStrength', [['0085', 3, 8], ['0047', 3, 10], ['1323', 3, 10], ['0585', 3, 12], ['0334', 2, 12], ['0241', 2, 12]]],
  ['fb-c', 'Full Body C', 'figureStrength', [['0739', 3, 10], ['0025', 2, 10], ['0027', 3, 10], ['0426', 2, 10], ['0586', 3, 12], ['0605', 3, 15]]]
]

const FIVE_BY_FIVE = [
  ['5x5-a', '5×5 A', 'barbell', [['0043', 5, 5], ['0025', 5, 5], ['0027', 5, 5]]],
  ['5x5-b', '5×5 B', 'barbell', [['0085', 5, 5], ['0426', 5, 5], ['2330', 5, 5]]],
  ['5x5-c', '5×5 C', 'barbell', [['0739', 5, 5], ['0047', 5, 5], ['1323', 5, 5]]]
]

// G-PLAN's own plan (docs/dev/GETYOURMUSCLE_PLAN.md §2.4.0): a lean, solid build while cutting
// slowly. Four lifting days (chest and shoulders, legs, back, arms), with the weekend free for
// football. Written out in full, the way the plan prescribes it, so a loaded
// routine needs no editing before the first session:
//   - a rep range per exercise under double progression (the routine's `prog`): reps climb to
//     the top of the range at one weight, then the weight goes up and reps go back to the bottom
//   - the rest the plan asks for: 2–3 min on the big lifts, 60–90 s on the small ones
//   - two warm-up sets on each day's first lift (Friday's dips are bodyweight: its note says
//     how to warm up instead)
//   - the plan's cues as notes (the left arm is ~5 % smaller, so it sets the reps)
//   - the incline treadmill walk after weights every session, toward the day's steps
//   - the gym's machines where they do the job as well: a chest press for the flat press, the
//     pec deck for a second fly, a reverse pec deck for the rear delts (Advanced Fitness)
//
// The user's choices, in the order they came:
//   - Width above all — broad shoulders and a wide frame. The side delts and the lats come
//     first: a lateral raise on every lifting day, early on Monday and Friday, and two lat
//     pulldowns on Wednesday — wide grip for width, narrow underhand for the stretch.
//   - Monday is the chest day (both presses and both flies); Friday's dips are its second day.
//   - One leg day: two left the user too sore for the other days. On Tuesday, so the legs are
//     recovered for weekend football; the back day after it leads its rows with a chest-supported
//     machine, so sore hamstrings and lower back stay out of the heaviest one.
//   - The back day is the user's own picks (wide and narrow underhand pulldowns, chest-supported
//     machine row, seated cable row, seated rope face pull), set up for hypertrophy.
//   - The arm day on Friday, so Monday follows two days off.
//   - Abs are the user's own: the plan carries no ab work (the waist comes from the cut; the plan
//     doc keeps the ab technique for reference).
// Nothing is trained two days running: biceps Wed/Fri, triceps and chest Mon/Fri.
// Weekly sets: side delts 16, lats 7 (back 13 with the rows), rear delts 9, chest 16 (Monday 13,
// upper 7), biceps 12, triceps 12 counting dips, quads 8, hamstrings 6.
const LEFT_SETS = '왼팔이 멈추면 그 세트는 끝'
const SMALL_LAST = '반동 없이 · 마지막 세트는 실패 직전까지'
// [id, sets, [bottom, top], rest seconds, extra fields]
const lift = (id, sets, [repsMin, reps], restSec, more) => ({ id, sets, reps, repsMin, weight: 0, restSec, ...more })
const first = { warmupSets: 2 }
const inclineWalk = { id: '3666', sets: 1, min: 20, speed: 5, note: '경사 10~12% · 하루 걸음 수 채우기' }

const GPLAN_SOLID = [
  ['g-upper-a', '상체 A · 가슴 어깨', 'barbell', [
    lift('0314', 4, [8, 10], 150, { ...first, note: LEFT_SETS }),   // dumbbell incline press
    lift('0577', 3, [8, 10], 120, { note: '손잡이가 가슴 가운데 높이에 오게 의자 조절' }),  // machine chest press
    lift('0405', 3, [8, 10], 120, { note: LEFT_SETS }),             // seated dumbbell shoulder press
    lift('0334', 4, [12, 15], 75, { note: SMALL_LAST }),            // dumbbell lateral raise
    lift('0179', 3, [12, 15], 75, { note: '아래에서 위로 — 윗가슴' }),  // low-to-high cable fly
    lift('0596', 3, [12, 15], 75, { note: '가슴 펴고, 손잡이를 모은 끝에서 1초 쥐어짜기' }),  // pec deck (chest fly machine)
    lift('0194', 3, [10, 12], 75),                                  // overhead rope triceps extension
    inclineWalk
  ]],
  // The one leg day: squat, hinge, press, curl and extension, 3 sets for the big lifts — enough to
  // keep and slowly build the legs through the cut without a week of soreness. The seated curl
  // trains the hamstrings at a long length; the laterals ride along for the side delts.
  ['g-lower', '하체 · 스쿼트', 'legs', [
    lift('0043', 3, [6, 8], 180, first),                            // barbell squat
    lift('0085', 3, [8, 10], 150, { note: '엉덩이를 뒤로 빼며 허벅지 뒤가 당기는 데까지만 내리기' }),  // Romanian deadlift
    lift('0739', 3, [10, 12], 120),                                 // leg press
    lift('0599', 3, [10, 12], 75),                                  // seated leg curl
    lift('0585', 2, [12, 15], 60),                                  // leg extension
    lift('0334', 4, [12, 15], 60, { note: SMALL_LAST }),            // dumbbell lateral raise
    lift('0594', 3, [12, 15], 60),                                  // seated calf raise
    inclineWalk
  ]],
  // Back, built with the user from their picks (2026-11-30), for hypertrophy: the gym's pulldown
  // has a wide and a medium neutral handle and a narrow underhand one. Two pulldowns for width
  // and the long lat stretch, a chest-supported machine row (heavy, stable, no lower back the day
  // after legs) and the seated cable row (full stretch forward) for thickness, then a seated rope
  // face pull for the upper back and rear delts, and the reverse pec deck (the user's add) after
  // the laterals rather than straight after the face pull, so the rear delts get their second lift
  // rested. Mostly 8–12 reps, taken close to failure.
  ['g-upper-b', '상체 B · 등', 'pullup', [
    lift('2330', 4, [8, 12], 120, { ...first, note: '와이드 그립 (손바닥이 마주보는 넓은 손잡이) · 가슴을 들고 팔꿈치를 옆구리로 끌어내리기 · 맨 위에서 광배를 쭉 늘리기' }),  // wide-grip lat pulldown
    lift('0245', 3, [8, 12], 90, { note: '좁은 언더그립 (손바닥이 나를 향하게) · 팔꿈치를 엉덩이 쪽으로 · 팔꿈치가 아픈 주에는 어깨보다 조금 넓은 패럴렐 그립으로' }),  // narrow underhand pulldown
    lift('1350', 3, [8, 12], 120, { note: '가슴을 패드에 대고 · 날개뼈를 모으며 팔꿈치를 뒤로 · 허리 · 허벅지 뒤는 쉬게' }),  // chest-supported machine row
    lift('0861', 3, [10, 12], 90, { note: '앞으로 보낼 때 등을 쭉 늘리고, 당길 때 가슴을 들고 날개뼈 모으기 · 상체를 흔들지 않기' }),  // seated cable row
    lift('0203', 3, [12, 15], 60, { note: '페이스풀: 랫풀다운 기구나 높은 케이블에 로프를 걸고 앉아서 · 얼굴 쪽으로 당기며 팔꿈치를 벌리고 등 조이기' }),  // seated rope face pull
    lift('0334', 4, [12, 15], 60, { note: SMALL_LAST }),            // dumbbell lateral raise
    lift('0602', 3, [12, 15], 60, { note: '팔은 살짝 굽힌 채, 날개뼈 말고 어깨 뒤로 벌리기' }),  // reverse pec deck
    lift('0447', 3, [8, 10], 75, { note: 'EZ바나 덤벨로 · 팔꿈치가 아프면 빼기' }),  // EZ-bar curl
    inclineWalk
  ]],
  // Dips open it: the lower chest and the triceps in one lift, and the chest's second day of the
  // week. Then biceps and triceps take turns, so each rests while the other works.
  ['g-arms', '팔 · 어깨', 'arm', [
    lift('0251', 3, [8, 12], 120, { note: '몸을 앞으로 기울여 아랫가슴 · 어깨가 팔꿈치 아래로 내려가지 않게 · 첫 세트 전 어시스트 딥스로 가볍게 1세트' }),  // chest dip
    lift('0334', 4, [12, 15], 60, { note: SMALL_LAST }),            // dumbbell lateral raise
    lift('0031', 3, [8, 10], 90),                                   // barbell curl
    lift('0060', 3, [10, 12], 75),                                  // skull crusher
    lift('0318', 3, [10, 12], 75, { note: LEFT_SETS }),             // incline dumbbell curl
    lift('0602', 3, [12, 15], 60, { note: '팔은 살짝 굽힌 채, 날개뼈 말고 어깨 뒤로 벌리기' }),  // reverse pec deck
    lift('0200', 3, [10, 12], 60),                                  // rope pushdown
    lift('0313', 3, [10, 12], 60, { note: LEFT_SETS }),             // dumbbell hammer curl
    inclineWalk
  ]]
]

// [weekday, routineKey] — weekday is a DAYN index, so 1 is Monday. Fixed weeks only: every
// plan repeats the same seven days, which is all the weekly plan model can represent.
const PLANS = {
  'gplan-solid': { routines: GPLAN_SOLID, routine: { prog: 'double' }, schedule: [[1, 'g-upper-a'], [2, 'g-lower'], [3, 'g-upper-b'], [5, 'g-arms']] },
  ppl: { routines: PPL, schedule: [[1, 'push'], [3, 'pull'], [5, 'legs']] },
  'upper-lower': { routines: UPPER_LOWER, schedule: [[1, 'upper-a'], [2, 'lower-a'], [4, 'upper-b'], [5, 'lower-b']] },
  'full-body': { routines: FULL_BODY, schedule: [[1, 'fb-a'], [3, 'fb-b'], [5, 'fb-c']] },
  '5x5': { routines: FIVE_BY_FIVE, schedule: [[1, '5x5-a'], [3, '5x5-b'], [5, '5x5-c']] }
}

// An exercise is either the short [id, sets, reps] or a full config object (G-PLAN's). Both come
// back as fresh objects, so a caller editing what it got can never reach the catalog.
const exConfig = e => (Array.isArray(e) ? { id: e[0], sets: e[1], reps: e[2], weight: 0 } : { ...e })

// `routine` is what every routine of the plan carries besides its exercises (G-PLAN: its rule).
const build = (routines, routine = {}) =>
  routines.map(([, name, emoji, list]) => ({ id: uid(), name, emoji, ...routine, ex: list.map(exConfig) }))

// Fresh routine objects (new ids) — [push, pull, legs]. The demo build seeds a history on
// top of exactly these three, so this entry point keeps its shape.
export const starterRoutines = () => build(PPL)

// [{ id, days }] for the chooser. The day count is read off the schedule rather than stored
// beside it, so the two can never disagree.
export const starterPlanOptions = () =>
  Object.entries(PLANS).map(([id, { schedule }]) => ({ id, days: schedule.length }))

// The weekdays a plan would claim, or null for an unknown id.
export const starterPlanDays = id => PLANS[id]?.schedule.map(([day]) => day) ?? null

// Fresh routines plus the weekdays to put them on, or null for an unknown id — a caller that
// treats null as "change nothing" can never half-apply a plan.
export const buildStarterPlan = id => {
  const plan = PLANS[id]
  if (!plan) return null
  const routines = build(plan.routines, plan.routine)
  // key → the id just minted for it, so the schedule below names its routine
  const byKey = Object.fromEntries(plan.routines.map(([key], i) => [key, routines[i].id]))
  return { routines, schedule: plan.schedule.map(([day, key]) => ({ day, routineId: byKey[key] })) }
}

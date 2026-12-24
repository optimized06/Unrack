import type { Equipment, Exercise, Muscle, TrackingType } from './db'

export type Difficulty = 'Beginner' | 'Intermediate'
export type SeedExercise = Omit<Exercise, 'createdAt' | 'updatedAt' | 'isFavorite' | 'lastViewedAt'> & { difficulty: Difficulty }
const nowIndependent = 0
const exercise = (id: string, name: string, primaryMuscle: Muscle, secondaryMuscles: Muscle[], equipment: Equipment, difficulty: Difficulty, instructions: string[], commonMistakes: string[], alternatives: string[]): SeedExercise => ({ id, name, primaryMuscle, secondaryMuscles, equipment, difficulty, category: 'Compound', trackingType: 'weight-reps' as TrackingType, instructions, commonMistakes, alternatives, isCustom: false })

export const exerciseSeed: SeedExercise[] = [
  exercise('bench-press','Barbell Bench Press','Chest',['Triceps','Shoulders'],'Barbell','Beginner',['Set the bar above your eyes and plant both feet firmly.','Lower the bar to the mid-chest with elbows slightly tucked.','Press up while keeping your shoulder blades set.'],['Bouncing the bar off the chest.','Flaring elbows aggressively.','Lifting the hips from the bench.'],['Dumbbell Bench Press','Push-Up']),
  exercise('dumbbell-curl','Dumbbell Bicep Curl','Biceps',['Forearms'],'Dumbbell','Beginner',['Stand tall with a dumbbell in each hand and elbows close to your sides.','Curl the weights toward the shoulders without swinging the upper arms.','Lower under control to full comfortable elbow extension.'],['Swinging the torso.','Letting elbows drift forward.','Rushing the lowering phase.'],['Hammer Curl','EZ-Bar Curl']),
  exercise('incline-dumbbell-press','Incline Dumbbell Press','Chest',['Shoulders','Triceps'],'Dumbbell','Beginner',['Set the bench to a low incline and brace your feet.','Lower both dumbbells beside the upper chest.','Press up and bring the weights together without clanking them.'],['Using an excessively steep bench.','Letting wrists fold back.','Dropping the elbows below a comfortable range.'],['Incline Barbell Press','Machine Chest Press']),
  exercise('push-up','Push-Up','Chest',['Triceps','Core'],'Bodyweight','Beginner',['Place hands just outside shoulder width and brace the trunk.','Lower your chest as one unit while keeping a neutral neck.','Push the floor away to return to a straight-arm position.'],['Sagging the hips.','Leading with the chin.','Shortening the range of motion.'],['Dumbbell Bench Press','Knee Push-Up']),
  exercise('overhead-press','Standing Overhead Press','Shoulders',['Triceps','Core'],'Barbell','Intermediate',['Start with the bar at the upper chest and ribs stacked over the pelvis.','Press vertically while moving the head slightly back.','Finish with biceps beside the ears and lower under control.'],['Overarching the lower back.','Pressing the bar around the face.','Using leg drive.'],['Dumbbell Shoulder Press','Landmine Press']),
  exercise('lateral-raise','Dumbbell Lateral Raise','Shoulders',[],'Dumbbell','Beginner',['Stand tall with soft elbows and the dumbbells at your sides.','Raise the arms to shoulder height with the elbows leading.','Lower slowly without swinging.'],['Shrugging the shoulders.','Swinging the torso.','Raising far above shoulder height.'],['Cable Lateral Raise','Machine Lateral Raise']),
  exercise('cable-pushdown','Cable Triceps Pushdown','Triceps',['Shoulders'],'Cable','Beginner',['Set the cable high and keep elbows close to your ribs.','Extend the elbows until the arms are straight.','Return the handle slowly without letting the shoulders roll forward.'],['Moving the upper arms.','Leaning heavily into the cable.','Snapping the elbows straight.'],['Overhead Triceps Extension','Close-Grip Push-Up']),
  exercise('cable-fly','Cable Chest Fly','Chest',['Shoulders'],'Cable','Beginner',['Set both pulleys around chest height and take a stable split stance.','Bring the handles together in a gentle arc with soft elbows.','Open until the chest is stretched without letting the shoulders roll forward.'],['Turning it into a press.','Overstretching the shoulder.','Using momentum from the hips.'],['Dumbbell Fly','Pec Deck']),
  exercise('parallel-bar-dip','Parallel Bar Dip','Triceps',['Chest','Shoulders'],'Bodyweight','Intermediate',['Support yourself on parallel bars with shoulders down.','Bend the elbows and lower until the shoulders remain comfortable.','Press through the bars to return to support.'],['Dropping too deep.','Shrugging into the ears.','Swinging the legs.'],['Bench Dip','Assisted Dip'])
]

export const seedExerciseRecord = (item: SeedExercise, timestamp: number): Exercise => ({ ...item, isFavorite: false, createdAt: timestamp || nowIndependent, updatedAt: timestamp || nowIndependent })

const more = (id: string, name: string, primaryMuscle: Muscle, equipment: Equipment, alternatives: string[] = []): SeedExercise => exercise(id, name, primaryMuscle, [], equipment, 'Beginner', [`Set up the ${equipment.toLowerCase()} securely and brace before the first rep.`, `Move through a controlled range while keeping the ${primaryMuscle.toLowerCase()} engaged.`, 'Return under control and repeat without sacrificing position.'], ['Using momentum to finish reps.','Rushing the lowering phase.','Choosing load before technique is consistent.'], alternatives)
exerciseSeed.push(...[
  more('romanian-deadlift','Romanian Deadlift','Hamstrings','Barbell',['Deadlift']), more('cable-lateral-raise','Cable Lateral Raise','Shoulders','Cable',['Dumbbell Lateral Raise']), more('plank','Plank','Core','Bodyweight',['Dead Bug']),
  more('machine-chest-press','Machine Chest Press','Chest','Machine',['Dumbbell Bench Press']), more('pec-deck','Pec Deck','Chest','Machine',['Cable Chest Fly']), more('incline-bench-press','Incline Bench Press','Chest','Barbell',['Incline Dumbbell Press']), more('lat-pulldown','Lat Pulldown','Back','Cable',['Pull-Up']), more('seated-cable-row','Seated Cable Row','Back','Cable',['Barbell Row']), more('t-bar-row','T-Bar Row','Back','Barbell',['Barbell Row']), more('single-arm-dumbbell-row','Single-Arm Dumbbell Row','Back','Dumbbell',['Barbell Row']), more('straight-arm-pulldown','Straight-Arm Pulldown','Back','Cable',['Lat Pulldown']), more('chest-supported-row','Chest-Supported Row','Back','Dumbbell',['Seated Cable Row']), more('reverse-pec-deck','Reverse Pec Deck','Shoulders','Machine',['Reverse Fly']), more('shrug','Barbell Shrug','Shoulders','Barbell',['Dumbbell Shrug']), more('ez-bar-curl','EZ-Bar Curl','Biceps','Barbell',['Barbell Curl']), more('incline-dumbbell-curl','Incline Dumbbell Curl','Biceps','Dumbbell',['Dumbbell Curl']), more('hammer-curl','Hammer Curl','Biceps','Dumbbell',['Dumbbell Curl']), more('overhead-tricep-extension','Overhead Triceps Extension','Triceps','Dumbbell',['Cable Triceps Pushdown']), more('squat','Barbell Squat','Quadriceps','Barbell',['Front Squat']), more('leg-press','Leg Press','Quadriceps','Machine',['Back Squat']), more('leg-extension','Leg Extension','Quadriceps','Machine',['Sissy Squat']), more('seated-leg-curl','Seated Leg Curl','Hamstrings','Machine',['Lying Leg Curl']), more('calf-raise','Standing Calf Raise','Calves','Machine',['Seated Calf Raise']), more('pull-up','Pull-Up','Back','Bodyweight',['Lat Pulldown']), more('assisted-pull-up','Assisted Pull-Up','Back','Machine',['Pull-Up']), more('single-arm-cable-row','Single-Arm Cable Row','Back','Cable',['Seated Cable Row']), more('face-pull','Face Pull','Shoulders','Cable',['Reverse Fly']), more('hack-squat','Hack Squat','Quadriceps','Machine',['Leg Press']), more('bulgarian-split-squat','Bulgarian Split Squat','Quadriceps','Dumbbell',['Walking Lunge']), more('lying-leg-curl','Lying Leg Curl','Hamstrings','Machine',['Seated Leg Curl']), more('goblet-squat','Goblet Squat','Quadriceps','Dumbbell',['Back Squat']), more('dumbbell-bench-press','Dumbbell Bench Press','Chest','Dumbbell',['Bench Press']), more('leg-curl','Leg Curl','Hamstrings','Machine',['Seated Leg Curl'])
])

exerciseSeed.push(
  exercise('band-squat','Band Squat','Quadriceps',['Glutes'],'Band','Beginner',
    ['Stand on the band and hold its ends at shoulder height.','Sit down between your hips with knees tracking over toes.','Press through your feet to stand.'], ['Letting the knees collapse inward.'], ['Walking Lunge']),
  exercise('band-squat-row','Band Squat Row','Back',['Quadriceps'],'Band','Beginner',
    ['Secure the band under your feet and hold both ends.','Squat with arms extended, then stand and draw elbows back.','Return slowly.'], ['Jerking the band.'], ['Band Squat']),
  exercise('band-shoulder-press','Band Shoulder Press','Shoulders',['Triceps'],'Band','Beginner',
    ['Stand on the band with hands at shoulder height.','Press overhead without arching your back.','Lower slowly.'], ['Leaning back.'], ['Push-Up']),
  exercise('band-reverse-fly','Band Reverse Fly','Shoulders',['Back'],'Band','Beginner',
    ['Hold the band in front of your chest with soft elbows.','Pull your hands apart while keeping shoulders down.','Return under control.'], ['Shrugging the shoulders.'], ['Dead Bug']),
  exercise('band-biceps-curl','Band Biceps Curl','Biceps',['Forearms'],'Band','Beginner',
    ['Stand on the band and keep elbows near your sides.','Curl your hands toward your shoulders.','Lower slowly.'], ['Swinging the torso.'], ['Dumbbell Bicep Curl']),
  exercise('dumbbell-romanian-deadlift','Dumbbell Romanian Deadlift','Hamstrings',['Glutes'],'Dumbbell','Beginner',
    ['Stand with dumbbells in front of your thighs and soften your knees.','Hinge at the hips, keeping the weights close to your legs.','Drive through your feet to stand tall.'],
    ['Rounding the lower back.','Turning the hinge into a squat.'], ['Glute Bridge']),
  exercise('dead-bug','Dead Bug','Core',[],'Bodyweight','Beginner',
    ['Lie on your back with knees above hips and arms reaching up.','Extend opposite arm and leg while keeping your lower back gently grounded.','Return and alternate sides.'],
    ['Arching the lower back.','Moving faster than you can control.'], ['Plank']),
  exercise('mountain-climber','Mountain Climber','Core',['Shoulders'],'Bodyweight','Beginner',
    ['Start in a high plank with hands beneath shoulders.','Drive one knee toward the chest without lifting the hips.','Alternate legs at a controlled pace.'],
    ['Bouncing the hips.','Letting the shoulders collapse.'], ['Dead Bug']),
  exercise('glute-bridge','Glute Bridge','Glutes',['Hamstrings'],'Bodyweight','Beginner',
    ['Lie on your back with feet flat and knees bent.','Press through your feet and lift your hips until shoulders, hips and knees align.','Lower slowly.'],
    ['Overarching the back.','Pushing through the toes.'], ['Goblet Squat']),
  exercise('walking-lunge','Walking Lunge','Quadriceps',['Glutes'],'Bodyweight','Beginner',
    ['Step forward into a comfortable split stance.','Bend both knees while keeping your torso tall.','Push through the front foot and step into the next lunge.'],
    ['Letting the front knee collapse inward.','Taking an unstable step.'], ['Goblet Squat']),
  exercise('worlds-greatest-stretch',"World's Greatest Stretch",'Core',['Hamstrings'],'Bodyweight','Beginner',
    ['Step into a long lunge with one hand on the floor.','Rotate the upper body toward the front leg and reach upward.','Return slowly and switch sides.'],
    ['Forcing the rotation.','Holding your breath.'], ['Dead Bug']),
)

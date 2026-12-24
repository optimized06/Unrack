import { motion } from 'motion/react'
import { ExerciseAnimation } from './ExerciseAnimation'
import type { Muscle } from '../data/db'

type Props = { name: string; primaryMuscle: Muscle; detail?: boolean; exerciseId?: string }
export function ExerciseMedia({ name, primaryMuscle, detail = false, exerciseId }: Props) { return <motion.div layoutId={`exercise-media-${exerciseId ?? name}`}><ExerciseAnimation exerciseId={exerciseId} name={name} primaryMuscle={primaryMuscle} detail={detail} /></motion.div> }

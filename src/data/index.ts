import type { Lesson, Module } from '../types'
import { module1 } from './module1'
import { module2 } from './module2'
import { module3, module4, module5 } from './module3to5'
import { module6, module7, module8 } from './module6to8'
import { module9 } from './module9'
import { FOUNDATION_ADDITIONS, module10 } from './newLessons'
import { applyEnrichment } from './enrichment'

// Milestone 2: four missing foundation lessons join Module 1; Module 10 adds analytical writing.
for (const l of FOUNDATION_ADDITIONS) if (!module1.lessons.some(x => x.id === l.id)) module1.lessons.push(l)

export const MODULES: Module[] = [module1, module2, module3, module4, module5, module6, module7, module8, module9, module10]
export const ALL_LESSONS: Lesson[] = MODULES.flatMap(m => m.lessons)
applyEnrichment(ALL_LESSONS)
export const lessonById = (id: string) => ALL_LESSONS.find(l => l.id === id)
export const moduleById = (id: string) => MODULES.find(m => m.id === id)

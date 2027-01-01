import { cascade } from './cascade'
import { criticalLine } from './critical-line'
import { escape } from './escape'
import { focus } from './focus'

export { createFigure, type Figure } from './engine'
export const FIGURES = { cascade, 'critical-line': criticalLine, escape, focus }

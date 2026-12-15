import type { Connect } from 'vite'

export function trainingHandler(action: string, env: Record<string, string>): Connect.NextHandleFunction
export function localTrainingHandler(action: string, env: Record<string, string>): Connect.NextHandleFunction

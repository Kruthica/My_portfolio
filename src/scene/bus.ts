/* Shared state between the WebGL world and the HTML skill labels. */
export type SkillPoint = { x: number; y: number; o: number }
export const skillBus = { pts: [] as SkillPoint[], hover: -1 }

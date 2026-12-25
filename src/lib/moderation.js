const BAD = /\b(fuck|shit|bitch|asshole|cunt|bastard|slut|whore|nigger|faggot)\w*/i
const CRISIS = /(kill myself|suicid|end it all|want to die|self[- ]?harm|hurt myself|don'?t want to be here)/i
export const hasBadWords = (t) => BAD.test(t)
export const isCrisis = (t) => CRISIS.test(t)

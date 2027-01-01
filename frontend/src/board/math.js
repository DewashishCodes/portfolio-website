import { Vector3 } from 'three'

export const TAU = Math.PI * 2
export const V = (x, y, z) => new Vector3(x, y, z)
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, k) => a + (b - a) * k
/** Frame-rate independent easing factor. */
export const soft = (dt, rate) => 1 - Math.exp(-dt * rate)

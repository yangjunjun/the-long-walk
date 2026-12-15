export const canvas = document.getElementById("scene") as HTMLCanvasElement,
  ctx = canvas.getContext("2d")!;
export const BW = 1871,
  BH = 840,
  FLOOR = 716;
export const CYCLE = 3.4,
  VELOCITY = 5.4,
  STANCE = 0.78,
  TAU = Math.PI * 2,
  WALKER_SCALE = 0.46;
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x: number) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};

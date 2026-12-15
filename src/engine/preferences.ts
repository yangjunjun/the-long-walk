// Private browsing and storage quotas must never prevent playback.
type Key =
  | "scene"
  | "story"
  | "efficient"
  | "journey"
  | "speed"
  | "audioVolume"
  | "ambientVolume"
  | "stepVolume"
  | "music";
export function read(key: Key) {
  try {
    return localStorage.getItem("walk." + key);
  } catch {
    return null;
  }
}
export function save(key: Key, value: string | boolean) {
  try {
    localStorage.setItem("walk." + key, String(value));
  } catch {
    /* session only */
  }
}
export function slider(
  key: "speed" | "audioVolume" | "ambientVolume" | "stepVolume",
) {
  const input = document.getElementById(key) as HTMLInputElement;
  const value = read(key);
  if (
    value &&
    Number(value) >= Number(input.min) &&
    Number(value) <= Number(input.max)
  )
    input.value = value;
  input.addEventListener("change", () => save(key, input.value));
  return input;
}

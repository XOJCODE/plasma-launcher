import type { LiveRoom } from "./room/scene";
import { STOPS, viewAt, type StopId, type View } from "./room/path";

const root = document.documentElement;
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const all = <T extends Element = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
/** poster: the still. loading: 3D on its way. live / paused: 3D, seen or covered. still: this visitor keeps the stills. */
const state = (s: "poster" | "loading" | "live" | "paused" | "still") => void (root.dataset.room = s);

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const canvas = $<HTMLCanvasElement>("#canvas");
const stillImage = $<HTMLImageElement>("#still");
const stillTall = $<HTMLSourceElement>(".room source");
const solid = $("#solid");
const plan = $(".plan");
const marks = $(".marks");
const me = $<SVGSVGElement>("#me");
const here = $("#here");
const sections = all(".stop");

let live: LiveRoom | null = null;

// ---- where the page is on the walk ----
let centres: number[] = [];
let block = [0, 0];
let shown = -1;
const spot = {} as View;
const measure = () => {
  const top = scrollY;
  centres = sections.map((s) => {
    const b = s.getBoundingClientRect();
    return b.top + top + b.height / 2;
  });
  const b = solid.getBoundingClientRect();
  block = [b.top + top, b.bottom + top];
};
const along = () => {
  const y = scrollY + innerHeight / 2;
  let i = 0;
  while (i < centres.length - 2 && y > centres[i + 1]) i++;
  // Stand still while a sign is in front of you; walk while it is not.
  const u = (y - centres[i]) / (centres[i + 1] - centres[i]);
  const k = Math.max(0, Math.min(1, (u - 0.2) / 0.6));
  return i + k * k * (3 - 2 * k);
};
const covered = () => document.hidden || (block[0] <= scrollY && block[1] >= scrollY + innerHeight) || viewer.open;
const names = Object.fromEntries(all(".plan a").map((a) => [a.dataset.at, a.textContent!]));

let doorOpen = false;
let shutByHand = false;
const swing = (open: boolean) => {
  if (doorOpen === open) return;
  doorOpen = open;
  live?.door(open);
};

function follow(now = false) {
  const t = along();
  const stop = Math.round(t);
  const hide = covered();
  if (live) {
    live.go(t, now);
    live.awake(!hide);
    state(hide ? "paused" : "live");
  }
  const id = STOPS[stop].id;
  if (stop !== shown) {
    shown = stop;
    for (const a of all(".plan a")) a.dataset.at === id ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current");
    here.textContent = names[id] ?? "";
    if (!live) showStill(id);
  }
  // The doors wait until you stand in front of them.
  const atDoor = t > STOPS.length - 1.25 && scrollY + innerHeight > centres[centres.length - 1] - innerHeight * 0.25;
  if (!atDoor) shutByHand = false;
  swing(atDoor && !shutByHand);
  leaves.textContent = doorOpen ? "Shut the doors" : "Open the doors";
  const inSolid = scrollY + innerHeight > block[0] + 40 && scrollY < block[1] - innerHeight * 0.25;
  const past = scrollY + innerHeight > document.body.scrollHeight - 60;
  marks.toggleAttribute("data-off", t > 0.04);
  const away = t < 0.5 || inSolid || past;
  plan.toggleAttribute("data-off", away);
  plan.inert = away;
  viewAt(t, false, spot);
  // 17.358 px to the metre, from the corner of the plan.
  me.style.transform = `translate(${((spot.x + 5.3) * 17.358).toFixed(1)}px, ${((spot.z + 4.8) * 17.358).toFixed(1)}px) rotate(${spot.yaw.toFixed(3)}rad)`;
}
function showStill(id: StopId) {
  stillTall.srcset = `./room/still/${id}-tall.webp`;
  stillImage.src = `./room/still/${id}.webp`;
}
// Point at a dot on the plan and it says which station that is.
for (const a of all(".plan a")) {
  const name = () => void (here.textContent = names[a.dataset.at!]);
  const back = () => void (here.textContent = names[STOPS[shown].id] ?? "");
  a.addEventListener("pointerenter", name);
  a.addEventListener("focus", name);
  a.addEventListener("pointerleave", back);
  a.addEventListener("blur", back);
}
let asked = 0;
const later = () => void (asked ||= requestAnimationFrame(() => { asked = 0; follow(); slide(); }));

// ---- the scroll rail ----
const rail = $(".rail");
const slider = $(".rail b");
const notches = sections.map(() => rail.insertBefore(document.createElement("i"), slider));
let [track, thumb, reach] = [0, 40, 1];
const fitRail = () => {
  track = rail.clientHeight;
  reach = Math.max(1, root.scrollHeight - innerHeight);
  thumb = Math.max(44, (track * innerHeight) / root.scrollHeight);
  slider.style.height = `${thumb}px`;
  notches.forEach((n, i) => {
    const k = Math.max(0, Math.min(1, (centres[i] - innerHeight / 2) / reach));
    n.style.top = `${k * (track - thumb) + thumb / 2 - 1}px`;
  });
};
const slide = () => {
  const k = Math.max(0, Math.min(1, scrollY / reach));
  slider.style.transform = `translate3d(0,${k * (track - thumb)}px,0)`;
  const now = String(Math.round(k * 100));
  if (rail.getAttribute("aria-valuenow") !== now) rail.setAttribute("aria-valuenow", now);
};
let grip = 0;
const pull = (y: number, behavior: ScrollBehavior) => scrollTo({ top: ((y - rail.getBoundingClientRect().top - grip) / (track - thumb)) * reach, behavior });
rail.addEventListener("pointerdown", (e) => {
  if (e.button) return;
  e.preventDefault();
  rail.setPointerCapture(e.pointerId);
  const inside = e.clientY - slider.getBoundingClientRect().top;
  const held = inside >= 0 && inside <= thumb;
  grip = held ? inside : thumb / 2;
  rail.toggleAttribute("data-held", held);
  if (!held) pull(e.clientY, calm.matches ? "instant" : "smooth");
});
rail.addEventListener("pointermove", (e) => rail.hasPointerCapture(e.pointerId) && (rail.hasAttribute("data-held") || Math.abs(e.movementY) > 1) && (rail.setAttribute("data-held", ""), pull(e.clientY, "instant")));
rail.addEventListener("lostpointercapture", () => rail.removeAttribute("data-held"));

// ---- a station's screen ----
const viewer = $<HTMLDialogElement>("#viewer");
const viewerImage = $<HTMLImageElement>("#viewer-img");
const SCREENS: [string, string][] = [
  ["store", "Store terminal"], ["radio", "Radio"], ["fuse", "Fuse box"], ["library", "Bookshelf"], ["bench", "Test bench"], ["pipboy", "Pip-Boy 3000"],
  ["game", "A game’s file"], ["trailer", "Trailer with sound"], ["sound", "Sound channels"], ["intro", "First launch"], ["help", "Visitor’s manual"], ["leave", "Leaving"],
];
let screen = 0;
let leaning = false;
const showScreen = (i: number) => {
  screen = (i + SCREENS.length) % SCREENS.length;
  const [key, name] = SCREENS[screen];
  $("#viewer-h").textContent = name;
  viewerImage.src = `./media/screens/${key}.webp`;
  viewerImage.alt = $<HTMLImageElement>(`[data-screen="${key}"] img`).alt;
};
for (const b of all<HTMLButtonElement>("[data-screen]")) b.addEventListener("click", async () => {
  const i = SCREENS.findIndex(([key]) => key === b.dataset.screen);
  const step = b.dataset.step as StopId | undefined;
  if (step && live && !leaning) {
    new Image().src = `./media/screens/${b.dataset.screen}.webp`;
    leaning = true;
    await live.lean(step);
  }
  showScreen(i);
  if (!viewer.open) viewer.showModal();
  follow();
});
viewer.addEventListener("close", () => {
  follow();
  if (leaning) void live?.lean(null);
  leaning = false;
});
$("#prev").addEventListener("click", () => showScreen(screen - 1));
$("#next").addEventListener("click", () => showScreen(screen + 1));
viewer.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") showScreen(screen - 1);
  if (e.key === "ArrowRight") showScreen(screen + 1);
});

// ---- the radio ----
const record = new Audio();
record.preload = "none";
record.volume = 0.6;
const say = $("#radio-say");
const keys = all<HTMLButtonElement>("[data-tune]");
const off = () => {
  record.pause();
  keys.forEach((k) => k.setAttribute("aria-pressed", "false"));
  say.textContent = "";
  live?.radio(false, 101);
};
for (const key of keys) key.addEventListener("click", async () => {
  if (key.getAttribute("aria-pressed") === "true") return off();
  keys.forEach((k) => k.setAttribute("aria-pressed", String(k === key)));
  live?.radio(true, Number(key.dataset.tune));
  say.textContent = "Tuning in…";
  record.src = `./sound/${key.dataset.record}.opus`;
  try {
    await record.play();
    say.textContent = "Playing. Press the station again to turn the set off.";
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
    off();
    say.textContent = "This browser could not play the record.";
  }
});
record.addEventListener("ended", off);

// ---- the trailer ----
$("#play").addEventListener("click", (e) => {
  e.preventDefault();
  const film = document.createElement("video");
  Object.assign(film, { controls: true, playsInline: true, src: "./media/trailer.mp4", poster: "./media/trailer-poster.jpg", width: 1280, height: 720 });
  film.setAttribute("aria-label", "Plasma Launcher trailer, 22 seconds, with sound");
  film.addEventListener("play", off);
  $("#play").replaceWith(film);
  film.focus();
  void film.play().catch(() => {});
});

// ---- the doors ----
const leaves = $<HTMLButtonElement>("#leaves");
const sound = (name: string) => {
  const a = new Audio(`./sound/door-${name}.ogg`);
  a.volume = 0.7;
  void a.play().catch(() => {});
};
leaves.addEventListener("click", () => {
  shutByHand = doorOpen;
  if (doorOpen) setTimeout(sound, 640, "shut");
  else {
    sound("latch");
    setTimeout(sound, 120, "open");
  }
  swing(!doorOpen);
  leaves.textContent = doorOpen ? "Shut the doors" : "Open the doors";
});

$("#copy").addEventListener("click", async (e) => {
  const b = e.currentTarget as HTMLButtonElement;
  try {
    await navigator.clipboard.writeText($("#hash").textContent!);
    b.textContent = "Copied";
  } catch {
    getSelection()?.selectAllChildren($("#hash"));
    b.textContent = "Selected";
  }
  setTimeout(() => (b.textContent = "Copy"), 1600);
});

// ---- bringing the room to life ----
async function begin() {
  if (live || calm.matches || root.dataset.room === "loading") return;
  state("loading");
  try {
    const { openRoom } = await import("./room/scene");
    const labels = new Map(all("[data-mark]").map((a) => [a.dataset.mark as StopId, a]));
    const made = await openRoom(canvas, "./", labels);
    if (calm.matches) return made.close();
    live = made;
    live.resize(canvas.clientWidth, canvas.clientHeight);
    if (doorOpen) live.door(true);
    follow(true);
    // Unpack the screenshots while nobody is scrolling yet.
    for (const i of all<HTMLImageElement>("main img")) {
      i.loading = "eager";
      void i.decode().catch(() => {});
    }
    Object.assign(window, { plasmaRoom: live });
  } catch {
    state("still");
  }
}
const size = new ResizeObserver(() => {
  measure();
  fitRail();
  slide();
  live?.resize(canvas.clientWidth, canvas.clientHeight);
  follow(true);
});
size.observe(canvas);
size.observe(document.body);
addEventListener("scroll", later, { passive: true });
document.addEventListener("visibilitychange", () => follow());
if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => live?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
canvas.addEventListener("webglcontextlost", () => {
  live = null;
  state("still");
  shown = -1;
  follow();
});
calm.addEventListener("change", () => {
  if (!calm.matches) return void begin();
  live?.close();
  live = null;
  state("still");
  shown = -1;
  follow();
});
if (calm.matches) state("still");
measure();
fitRail();
slide();
follow(true);
// The still is on screen first; the 3D follows once the page has nothing better to do.
const soon = () => ("requestIdleCallback" in window ? requestIdleCallback(() => void begin(), { timeout: 1500 }) : setTimeout(begin, 300));
if (document.readyState === "complete") soon();
else addEventListener("load", soon, { once: true });


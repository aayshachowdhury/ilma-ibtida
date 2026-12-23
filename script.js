const $ = (id) => document.getElementById(id);
let timers = [];
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

// ---------- family tree hearts: [x, y, size, lines of text] ----------
const family = [
  [200, 150, 1.15, ["Ilma"], "star"],
  [158, 235, .78, ["Ismam"]],
  [242, 235, .78, ["Amela"]],
  [162, 58, .72, ["Dina"]],
  [238, 58, .72, ["Titu"]],
  [72, 208, .8, ["Nabiba"]],
  [328, 208, .8, ["Samaha"]],
  [200, 312, .8, ["Kashif"]],
  [200, 392, .9, ["Iftekhar"]],
  [63, 75, 1.18, ["Salma Mami &", "Babu Mama's", "Family"]],
  [337, 75, 1.18, ["Shuchi Mami &", "Minhaz Mama's", "Family"]],
  [65, 355, 1.22, ["Rina Khala,", "Hefazot Uncle", "& Taha"]],
  [335, 355, 1.22, ["Runa Khala,", "Nazim Uncle", "& Sabila"]],
];
const heartShape = "M0 40C-30 20-52 3-52-18C-52-35-39-46-25-46C-13-46-4-39 0-29C4-39 13-46 25-46C39-46 52-35 52-18C52 3 30 20 0 40Z";

function drawHearts() {
  $("hearts").innerHTML = family.map(([x, y, size, lines, star], i) => {
    const big = size > 1 && !star;
    const font = star ? 30 : big ? 12 : 15;
    // sparks that twinkle on top of Ilma's heart
    const sparkles = !star ? "" : [[-34,-24],[-20,-36],[24,-34],[38,-16],[-40,-4],[14,18],[-16,20],[0,-20],[32,8]].map(([sx, sy], n) =>
      `<g transform="translate(${sx} ${sy})"><path class="sparkle" style="animation-delay:${n * .17}s" d="M0-11L3-3L11 0L3 3L0 11L-3 3L-11 0L-3-3Z"/></g>`).join("");
    const text = lines.map((line, n) =>
      `<text y="${(star ? 0 : big ? -20 : -8) + n * 15}" font-size="${font}">${line.replace("&", "&amp;")}</text>`).join("");
    return `<g transform="translate(${x} ${y})"><g class="heart ${star || ""}" style="animation-delay:${1 + i * .35}s">
      <path d="${heartShape}" transform="scale(${size})"/>${text}${sparkles}</g></g>`;
  }).join("");
}

// ---------- balloons ----------
function makeBalloons() {
  const colors = ["#f49ab8", "#f7bfd0", "#e87aa0", "#e9c587", "#d9b8ea"];
  $("balloons").innerHTML = "";
  for (let i = 0; i < 18; i++) {
    const b = document.createElement("div");
    b.className = "balloon";
    b.style.left = Math.random() * 90 + "%";
    b.style.background = colors[i % colors.length];
    b.style.animationDelay = Math.random() * 7 + "s";
    $("balloons").appendChild(b);
  }
}

// ---------- page 2 ----------
function play() {
  timers.forEach(clearTimeout); timers = [];
  $("message").hidden = false;
  $("family").hidden = true;
  $("nextBtn").hidden = true;
  $("cradle").classList.remove("go");
  document.querySelectorAll(".fade").forEach((el) => el.classList.remove("show"));
  window.scrollTo(0, 0);
  makeBalloons();
  document.querySelectorAll(".fade").forEach((el, i) => later(() => el.classList.add("show"), 2500 + i * 1100));
  later(() => {
    $("cradle").classList.add("go");
    $("lane").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 8500);
  later(() => ($("nextBtn").hidden = false), 17000);
  later(showFamily, 21000);
}

// ---------- page 3 ----------
function showFamily() {
  timers.forEach(clearTimeout); timers = [];
  $("message").hidden = true;
  $("family").hidden = false;
  drawHearts();
  window.scrollTo(0, 0);
}

$("openBtn").onclick = () => {
  document.body.classList.add("open");
  play();
};
$("nextBtn").onclick = showFamily;
$("againBtn").onclick = play;

// ---------- music box tune (our own melody, no audio file needed) ----------
const notes = [523, 659, 784, 1047, 880, 784, 659, 784, 698, 880, 1047, 880, 784, 659, 587, 523];
let audio, volume, musicTimer, step = 0;

function playNote() {
  const t = audio.currentTime;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "sine";
  osc.frequency.value = notes[step++ % notes.length];
  gain.gain.setValueAtTime(0.25, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
  osc.connect(gain).connect(volume);
  osc.start(t);
  osc.stop(t + 1.2);
}

const soundBtn = document.createElement("button");
soundBtn.className = "pill";
soundBtn.textContent = "Sound off";
soundBtn.hidden = true;
soundBtn.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:8";
document.body.appendChild(soundBtn);

function startMusic() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    volume = audio.createGain();
    volume.connect(audio.destination);
  }
  audio.resume();
  if (!musicTimer) musicTimer = setInterval(playNote, 420);
  soundBtn.textContent = "Sound off";
  soundBtn.hidden = false;
}

soundBtn.onclick = () => {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
    soundBtn.textContent = "Sound on";
  } else startMusic();
};

// phones allow sound only after a tap, so the music starts with "Open it"
$("openBtn").addEventListener("click", startMusic);
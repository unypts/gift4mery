/* =========================================================
   1. FALLING SNOW ANIMATION
========================================================= */
const canvas = document.getElementById('snow-canvas');
const ctx = canvas.getContext('2d');
let flakes = [];

function resizeSnow() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeSnow);
resizeSnow();

for (let i = 0; i < 95; i++) {
  flakes.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 2.8 + 1,
    speedY: Math.random() * 1.1 + 0.4,
    speedX: Math.random() * 0.6 - 0.3,
    opacity: Math.random() * 0.7 + 0.25
  });
}

function drawSnow() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  flakes.forEach(f => {
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(248, 244, 238, ${f.opacity})`;
    ctx.fill();
    f.y += f.speedY;
    f.x += f.speedX;
    if (f.y > canvas.height) {
      f.y = -5;
      f.x = Math.random() * canvas.width;
    }
  });
  requestAnimationFrame(drawSnow);
}
drawSnow();

/* =========================================================
   2. STAGE NAVIGATION & VINYL AUDIO
========================================================= */
function goToStage(stageNum) {
  document.querySelectorAll('.stage').forEach(s => s.classList.remove('active'));
  document.getElementById(`stage-${stageNum}`).classList.add('active');
}

document.getElementById('start-btn').addEventListener('click', () => {
  goToStage(2);
});

const audio = document.getElementById('bg-music');
const audioBtn = document.getElementById('audio-toggle');

document.querySelectorAll('.vinyl-choice').forEach(card => {
  card.addEventListener('click', () => {
    const songFile = card.getAttribute('data-song');
    audio.src = songFile;
    audio.play().catch(() => {
      // Browser handles audio if local file isn't added yet
    });
    audioBtn.classList.remove('hidden');
    audioBtn.textContent = '♪ Pause';
    goToStage(3);
  });
});

audioBtn.addEventListener('click', () => {
  if (audio.paused) {
    audio.play();
    audioBtn.textContent = '♪ Pause';
  } else {
    audio.pause();
    audioBtn.textContent = '♪ Play';
  }
});

document.getElementById('to-quest-btn').addEventListener('click', () => {
  goToStage(4);
});

/* =========================================================
   3. RUSTY LAKE ESCAPE ROOM LOGIC
========================================================= */
const state = {
  lampOn: false,
  crowTilted: false,
  fishFlipped: false,
  cubesSolved: false,
  gridSolved: false,
  pianoSolved: false,
  inventory: [],
  hintIndex: 0
};

const hints = [
  "Hint 1: Click the brass wall lamp to illuminate the wallpaper, and click the crow & fish frames to inspect them closely.",
  "Hint 2: The glowing wall beside the lamp shows the 4 symbols (◈, ❖, ✦, ❂) for the lower cabinet lock.",
  "Hint 3: In the upper cabinet grid, advance both colored arrows to the end of the track to get the Sheet Music.",
  "Hint 4: Flip the fish frame upside down and tilt the crow frame to find the 4-note piano melody (C - E - G - B)."
];

const statusText = document.getElementById('room-status');
const modal = document.getElementById('puzzle-modal');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');

document.getElementById('close-modal').addEventListener('click', () => {
  modal.classList.add('hidden');
});

document.getElementById('hint-btn').addEventListener('click', () => {
  const hint = hints[state.hintIndex % hints.length];
  state.hintIndex++;
  document.getElementById('hint-btn').textContent = `Hint (${Math.min(state.hintIndex, 4)}/4)`;
  openModal("A Whispered Clue", `<p>${hint}</p>`);
});

function openModal(title, htmlContent) {
  modalTitle.textContent = title;
  modalBody.innerHTML = htmlContent;
  modal.classList.remove('hidden');
}

function addInventory(itemLabel) {
  if (state.inventory.includes(itemLabel)) return;
  state.inventory.push(itemLabel);
  state.inventory.forEach((item, idx) => {
    const slot = document.getElementById(`slot-${idx + 1}`);
    if (slot) {
      slot.classList.remove('empty');
      slot.textContent = item;
    }
  });
  checkEscapeReady();
}

function checkEscapeReady() {
  if (state.cubesSolved && state.gridSolved && state.pianoSolved) {
    document.getElementById('obj-exit-portal').classList.remove('hidden');
    statusText.textContent = "The doorway to the snowy courtyard has opened!";
  }
}

// Web Audio simple piano synthesizer so keys actually sound musical
function playNoteFreq(freq) {
  try {
    const actx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.18, actx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start();
    osc.stop(actx.currentTime + 0.7);
  } catch (e) {}
}

// Room Object Click Handlers
document.querySelectorAll('.interactive-obj').forEach(obj => {
  obj.addEventListener('click', () => {
    const action = obj.getAttribute('data-action');

    if (action === 'toggle-lamp') {
      state.lampOn = !state.lampOn;
      document.getElementById('lamp-glow').setAttribute('opacity', state.lampOn ? '0.55' : '0');
      document.getElementById('secret-wall-symbols').setAttribute('opacity', state.lampOn ? '1' : '0');
      statusText.textContent = state.lampOn
        ? "Warm light reveals hidden symbols on the damask wallpaper."
        : "The wall lamp clicks off.";
    }

    if (action === 'inspect-mirror') {
      openModal("The Dark Mirror", "<p>Only two reflections belong in this room. Look closely at the frames beside me.</p>");
    }

    if (action === 'inspect-tree') {
      openModal("The Garden Portrait", "<p>A quiet figure stands beneath the old tree. Carved into the frame corner is the letter: <strong>C</strong>.</p>");
    }

    if (action === 'tilt-crow') {
      state.crowTilted = !state.crowTilted;
      obj.setAttribute('transform', state.crowTilted ? 'rotate(-7 367 110)' : '');
      openModal("The Crow Gentleman", "<p>You tilt the frame slightly. Behind the corner is written: <strong>2nd Note = E</strong>.</p>");
    }

    if (action === 'flip-fish') {
      state.fishFlipped = !state.fishFlipped;
      const fishArt = document.getElementById('fish-art');
      fishArt.setAttribute('transform', state.fishFlipped ? 'translate(492,145) rotate(180)' : 'translate(492,145)');
      openModal("The Silver Fish", "<p>Turning the fish upside down reveals two notes scratched on the glass: <strong>3rd = G, 4th = B</strong>.</p>");
    }

    if (action === 'inspect-redwoods') {
      openModal("The Crimson Forest", "<p>Deep autumn trees. Nothing is hidden behind this frame.</p>");
    }

    if (action === 'inspect-shadow') {
      openModal("The Watcher", "<p>Two glowing white eyes stare from the dark valley. <em>\"Light the brass sconce to read the wall.\"</em></p>");
    }

    // PUZZLE 1: 4-Cube Symbol Lock on Lower Cabinet
    if (action === 'open-cubes') {
      if (state.cubesSolved) {
        openModal("Cabinet Lock", "<p>Already unlocked! You found the <strong>Brass Key</strong> inside.</p>");
        return;
      }
      const symbols = ['◈', '❖', '✦', '❂'];
      let current = [0, 0, 0, 0];

      openModal("The Four Cubes", `
        <p>Align the four cube faces with the secret symbols on the wall.</p>
        <div class="cube-grid">
          <button class="cube-btn" data-idx="0">◈</button>
          <button class="cube-btn" data-idx="1">◈</button>
          <button class="cube-btn" data-idx="2">◈</button>
          <button class="cube-btn" data-idx="3">◈</button>
        </div>
        <p id="cube-feedback" style="font-size:0.95rem;color:#c9a84e;"></p>
      `);

      document.querySelectorAll('.cube-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const i = Number(btn.getAttribute('data-idx'));
          current[i] = (current[i] + 1) % symbols.length;
          btn.textContent = symbols[current[i]];
          if (current[0] === 0 && current[1] === 1 && current[2] === 2 && current[3] === 3) {
            state.cubesSolved = true;
            addInventory("Brass Key");
            document.getElementById('cube-feedback').textContent = "Click! The compartment opens — you obtained the Brass Key!";
          }
        });
      });
    }

    // PUZZLE 2: Arrow Slider Grid on Upper Cabinet
    if (action === 'open-grid') {
      if (state.gridSolved) {
        openModal("Cabinet Grid", "<p>Solved! You already retrieved the <strong>Torn Sheet Music</strong>.</p>");
        return;
      }
      let greenPos = 0;
      let bluePos = 1;

      function renderGrid() {
        openModal("Cabinet Slider Lock", `
          <p>Click the green or blue arrow tiles to slide them both to the right end.</p>
          <div class="slider-track" id="slider-track"></div>
          <p id="grid-feedback" style="font-size:0.95rem;color:#c9a84e;"></p>
        `);
        const track = document.getElementById('slider-track');
        for (let c = 0; c < 5; c++) {
          const cell = document.createElement('div');
          cell.className = 'grid-cell';
          if (c === greenPos) {
            cell.classList.add('green');
            cell.textContent = '»';
            cell.style.cursor = 'pointer';
            cell.onclick = () => {
              if (greenPos + 1 !== bluePos && greenPos < 3) {
                greenPos++;
                renderGrid();
              }
            };
          } else if (c === bluePos) {
            cell.classList.add('blue');
            cell.textContent = '»';
            cell.style.cursor = 'pointer';
            cell.onclick = () => {
              if (bluePos < 4) {
                bluePos++;
                renderGrid();
              }
            };
          } else {
            cell.textContent = '‹';
          }
          track.appendChild(cell);
        }

        if (greenPos === 3 && bluePos === 4) {
          state.gridSolved = true;
          addInventory("Sheet Music");
          document.getElementById('grid-feedback').textContent = "Unlocked! Inside the cabinet was Torn Sheet Music.";
        }
      }
      renderGrid();
    }

    // PUZZLE 3: Grand Piano 4-Note Sequence
    if (action === 'open-piano') {
      if (state.pianoSolved) {
        openModal("Grand Piano", "<p>The melody lingers in the air. The exit portal is open!</p>");
        return;
      }
      const targetSeq = ['C', 'E', 'G', 'B'];
      let played = [];
      const freqs = { C: 261.63, D: 293.66, E: 329.63, G: 392.00, B: 493.88 };

      openModal("The Grand Piano", `
        <p>Play the 4-note melody hidden across the room's paintings.</p>
        <div class="piano-keys">
          <button class="p-key" data-note="C">C</button>
          <button class="p-key" data-note="D">D</button>
          <button class="p-key" data-note="E">E</button>
          <button class="p-key" data-note="G">G</button>
          <button class="p-key" data-note="B">B</button>
        </div>
        <p id="piano-feedback" style="font-size:0.95rem;color:#c9a84e;">Notes played: —</p>
      `);

      document.querySelectorAll('.p-key').forEach(key => {
        key.addEventListener('click', () => {
          const note = key.getAttribute('data-note');
          playNoteFreq(freqs[note]);
          played.push(note);
          if (played.length > 4) played.shift();
          document.getElementById('piano-feedback').textContent = `Notes played: ${played.join(' - ')}`;

          if (played.join('') === targetSeq.join('')) {
            state.pianoSolved = true;
            addInventory("Snow Key");
            document.getElementById('piano-feedback').textContent = "A resonant chord echoes—a hidden doorway opens in the wall!";
          }
        });
      });
    }

    if (action === 'escape-room') {
      goToStage(5);
    }
  });
});

/* =========================================================
   4. STAGE 5: PICK UP LETTER IN SNOW -> REVEAL PICS & TEXT
========================================================= */
document.getElementById('pick-letter-btn').addEventListener('click', () => {
  document.getElementById('snow-envelope-view').classList.add('hidden');
  document.getElementById('final-letter-view').classList.remove('hidden');
});
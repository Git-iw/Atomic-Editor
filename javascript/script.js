// CORE CHEMISTRY RULES

// Default atom - Hydrogen: Z = 1, A = 1u, e = 1
const atom = {
    protons: 1,
    electrons: [1],
    neutrons: 0,
    max_protons: 20,
};

let status_nucleus_stability;
let status_ion_stability;
let draggedElectron = null;
let sourceShell = null;

const common_ion_charges = {
  "hydrogen": [0, 1, -1],
  "helium": [0],
  "lithium": [0, 1],
  "beryllium": [0, 2],
  "boron": [0, 3],
  "carbon": [0, 4, -4],
  "nitrogen": [0, 3, 5, -3],
  "oxygen": [0, -2],
  "fluorine": [0, -1],
  "neon": [0],
  "sodium": [0, 1],
  "magnesium": [0, 2],
  "aluminium": [0, 3],
  "silicon": [0, 4],
  "phosphorus": [0, 3, 5],
  "sulfur": [0, -2, 4, 6],
  "chlorine": [0, -1, 1, 3, 5, 7],
  "argon": [0],
  "potassium": [0, 1],
  "calcium": [0, 2]
};

const atoms_z = {
    "hydrogen": 1,
    "helium": 2,
    "lithium": 3,
    "beryllium": 4,
    "boron": 5,
    "carbon": 6,
    "nitrogen": 7,
    "oxygen": 8,
    "fluorine": 9,
    "neon": 10,
    "sodium": 11,
    "magnesium": 12,
    "aluminium": 13,
    "silicon": 14,
    "phosphorus": 15,
    "sulfur": 16,
    "chlorine": 17,
    "argon": 18,
    "potassium": 19,
    "calcium": 20
}

const atoms_a = {
    "hydrogen": 1,
    "helium": 4,
    "lithium": 6,
    "beryllium": 9,
    "boron": 10,
    "carbon": 12,
    "nitrogen": 14,
    "oxygen": 16,
    "fluorine": 19,
    "neon": 20,
    "sodium": 23,
    "magnesium": 24,
    "aluminium": 27,
    "silicon": 28,
    "phosphorus": 31,
    "sulfur": 32,
    "chlorine": 35,
    "argon": 40,
    "potassium": 39,
    "calcium": 40
}

// Capacity of each Shell according to Bohr's model
function shell_capacity(n) {
    return n === 1 ? 2 : 8;
}

function calculate_charge(atom) {
    let current_total_electrons = total_electrons(atom);
    let charge = atom.protons - current_total_electrons;
    return charge;
}

function total_electrons(atom) {
    let sum = 0;
    for (let e = 0; e < atom.electrons.length; e++) {
        sum += atom.electrons[e];
    }
    return sum;
}

function electron_velocity(shell_number) {
    let e_velocity = (2.18 * 10**6 * atom.protons) / shell_number;
    return e_velocity;
}

function shell_energy_level(shell_number) {
    let s_energy_level = (-13.6)/(shell_number ** 2);
    return s_energy_level;
}

function valency(atom, shell_number) {
    let last_shell_index = atom.electrons.length;
    let valence_electrons = atom.electrons[last_shell_index - 1];
    let duplet = 2;
    let octet = 8;
    let valency;
    
    if (shell_number > 1) {
        if (valence_electrons <= 4) {
            valency = valence_electrons;
        }
        else {
            valency = octet - valence_electrons;
        }
    }
    else if (shell_number == 1) {
        valency = duplet - valence_electrons;
        if (valency === 0) valency = 0;
    }

    return valency;
}

function check_noble_gas(atom) {
    let last_shell_index = atom.electrons.length;
    let valence_electrons = atom.electrons[last_shell_index - 1];
    let charge = calculate_charge(atom);
    let shell_cap = shell_capacity(last_shell_index);
    let is_it_noble;

    if (charge == 0 && valence_electrons == shell_cap) {
        is_it_noble = true;
        return is_it_noble;
    }
    else {
        is_it_noble = false;
        return is_it_noble;
    }
}

function get_element_name(protons) {
    return Object.keys(atoms_z).find(key => atoms_z[key] == protons);
}

function stability_neutrons(atom) {
    let element_name = Object.keys(atoms_z).find(key => atoms_z[key] == atom.protons);
    let expected_neutrons = atoms_a[element_name] - atom.protons;
    let neutron_diff = atom.neutrons - expected_neutrons;

    if (neutron_diff == 0) {
        status_nucleus_stability = "Stable";
    }
    else if (neutron_diff < 0 && neutron_diff > -9) {
        status_nucleus_stability = "Unstable(possible via artificial methods)";
    }
    else if (neutron_diff > 0 && neutron_diff < 9) {
        status_nucleus_stability = "Unstable(possible via artificial methods)";
    }
    else if (neutron_diff < 0 && neutron_diff <= -9) {
        status_nucleus_stability = "Critical(immediate decay)"
    }
    else if (neutron_diff > 0 && neutron_diff >= 9) {
        status_nucleus_stability = "Critical(immediate decay)"
    }
}

function stability_ions(atom) {
    let element_name = get_element_name(atom.protons);
    let charge = calculate_charge(atom);
    
    if (common_ion_charges[element_name].includes(charge)) {
        status_ion_stability = "Stable";
    }
    else if (Math.abs(charge) < 3) {
        status_ion_stability = "Unstable";
    }
    else {
        status_ion_stability = "Critical(too extreme)";
    }
}

function renderAtom() {
    console.clear();
    console.log("Atom: ", atom);
    console.log("Charge: ", calculate_charge(atom));
    console.log("Nuclear Stability: ", status_nucleus_stability);
    console.log("Ion Stability: ", status_ion_stability);

    console.log("----- Shell Info -----");

    for (let i = 0; i < atom.electrons.length; i++) {
        let shellNumber = i + 1;
        console.log(
            `Shell ${shellNumber}:`,
            `Electrons = ${atom.electrons[i]}`,
            `Energy = ${shell_energy_level(shellNumber)} eV`,
            `Electron Velocity = ${electron_velocity(shellNumber)} m/s`
        );
    }

    renderVisualizer();
    updateInfoPanel();
}

// Emit radiation wave when electron drops to lower shell
function emitRadiation(fromShell, toShell) {
    const playground = document.querySelector(".visual-playground");
    const wave = document.createElement("div");
    wave.className = "radiation-wave";

    const Ei = shell_energy_level(fromShell + 1);
    const Ef = shell_energy_level(toShell + 1);
    const energy = Math.abs(Ef - Ei); // eV (number)
    const energyStr = isFinite(energy) ? energy.toFixed(2) : 'NaN';
    console.log('emitRadiation: from', fromShell, 'to', toShell, 'energy', energyStr, 'eV');

    if (!isFinite(energy) || energy <= 0) {
        console.warn('emitRadiation aborted: invalid energy', energy);
        return;
    }

    // Determine wavelength (nm) and map to color if within visible range
    const wavelength = 1240 / energy; // nm (approx)
    let color = null;
    if (energy >= 1.65 && energy <= 3.26 && wavelength >= 380 && wavelength <= 750) {
        color = wavelengthToRGB(wavelength);
        console.log('emitRadiation: visible-range detected, wavelength', Math.round(wavelength), 'nm, color', color);
    } else {
        console.log('emitRadiation: not visible-range, wavelength', Math.round(wavelength));
    }

    const bgInner = color ? color : 'rgba(255,255,0,0.9)';
    const bgOuter = color ? color.replace('rgb(', 'rgba(').replace(')', ',0.25)') : 'rgba(255,100,0,0.35)';

    wave.style.cssText = `
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: radial-gradient(circle, ${bgInner} 0%, ${bgOuter} 50%, transparent 70%);
        animation: radiate 3s ease-out forwards;
        pointer-events: none;
        z-index: 100;
        box-shadow: 0 0 30px 8px ${bgInner};
    `;

    playground.appendChild(wave);

    // Show energy message (colored if visible)
    const msg = document.createElement("div");
    msg.className = "energy-message";
    msg.textContent = `⚡ Photon emitted: ${energyStr} eV (${wavelength ? Math.round(wavelength) + ' nm' : ''})`;
    msg.style.cssText = `
        position: absolute;
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        color: ${color ? color : '#ffd700'};
        font-weight: bold;
        font-size: 16px;
        animation: fadeOut 3s ease-out forwards;
        z-index: 101;
        text-shadow: 0 0 14px ${color ? color : 'rgba(255,215,0,0.8)'};
    `;
    playground.appendChild(msg);

    setTimeout(() => {
        wave.remove();
        msg.remove();
    }, 3200);
}

function showInfoMessage(text, color = '#ffd700', duration = 2000) {
    try {
        const playground = document.querySelector('.visual-playground');
        const msg = document.createElement('div');
        msg.className = 'energy-message';
        msg.textContent = text;
        msg.style.cssText = `
            position: absolute;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            color: ${color};
            font-weight: bold;
            font-size: 16px;
            animation: fadeOut ${duration / 1000}s ease-out forwards;
            z-index: 101;
            text-shadow: 0 0 14px ${color};
        `;
        playground.appendChild(msg);
        setTimeout(() => msg.remove(), duration + 200);
    } catch (err) { /* ignore */ }
}

// Map wavelength (nm) to approximate RGB string like 'rgb(255,100,50)'
function wavelengthToRGB(wavelength) {
    let r = 0, g = 0, b = 0;
    const w = wavelength;
    if (w >= 380 && w < 440) {
        r = - (w - 440) / (440 - 380);
        g = 0.0;
        b = 1.0;
    } else if (w >= 440 && w < 490) {
        r = 0.0;
        g = (w - 440) / (490 - 440);
        b = 1.0;
    } else if (w >= 490 && w < 510) {
        r = 0.0;
        g = 1.0;
        b = - (w - 510) / (510 - 490);
    } else if (w >= 510 && w < 580) {
        r = (w - 510) / (580 - 510);
        g = 1.0;
        b = 0.0;
    } else if (w >= 580 && w < 645) {
        r = 1.0;
        g = - (w - 645) / (645 - 580);
        b = 0.0;
    } else if (w >= 645 && w <= 750) {
        r = 1.0;
        g = 0.0;
        b = 0.0;
    }

    // Intensity correction near vision limits
    let factor = 1.0;
    if (w > 700) {
        factor = 0.3 + 0.7 * (750 - w) / (750 - 700);
    } else if (w < 420) {
        factor = 0.3 + 0.7 * (w - 380) / (420 - 380);
    }

    r = Math.round(Math.max(0, Math.min(1, r * factor)) * 255);
    g = Math.round(Math.max(0, Math.min(1, g * factor)) * 255);
    b = Math.round(Math.max(0, Math.min(1, b * factor)) * 255);

    return `rgb(${r}, ${g}, ${b})`;
}

function computeShellRadius(shellIndex) {
    const playground = document.querySelector('.visual-playground');
    if (!playground) return 60 + shellIndex * 70;
    const rect = playground.getBoundingClientRect();
    const maxR = Math.min(rect.width, rect.height) / 2 - 40; // leave padding
    const shellsCount = Math.max(1, atom.electrons.length);
    const spacing = Math.max(40, Math.min(70, Math.floor((maxR - 40) / shellsCount)));
    const base = 40;
    return Math.max(30, Math.min(maxR - 10, base + shellIndex * spacing));
}

function animateElectronMove(electronElem, toShell, duration = 600, mode = 'arc') {
    return new Promise((resolve) => {
        if (!electronElem) return resolve();
        try {
            const playground = document.querySelector('.visual-playground');
            const rect = playground.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // current position (center-relative)
            const eRect = electronElem.getBoundingClientRect();
            let curX = (eRect.left + eRect.width / 2) - centerX;
            let curY = (eRect.top + eRect.height / 2) - centerY;

            // If element is exactly at center, pick a random angle to avoid degenerate behaviour
            if (Math.abs(curX) < 0.5 && Math.abs(curY) < 0.5) {
                const randA = (Math.random() * Math.PI * 2);
                curX = Math.cos(randA) * 10;
                curY = Math.sin(randA) * 10;
            }

            // prefer a stored angle if available to keep consistent orbital position
            let angle = null;
            try { if (electronElem.dataset.angle && Number.isFinite(Number(electronElem.dataset.angle))) angle = Number(electronElem.dataset.angle); } catch(_) {}
            if (angle === null) angle = Math.atan2(curY, curX);

            // target coordinates based on preserved angle (keeps motion radial)
            const targetRadius = computeShellRadius(toShell);
            const targetX = Math.cos(angle) * targetRadius;
            const targetY = Math.sin(angle) * targetRadius;

            // easing functions
            const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
            const easeInQuad = (t) => t * t;
            const startTime = performance.now();

            // ensure we don't have conflicting CSS transitions
            electronElem.style.transition = '';

            // Choose path: 'arc' uses a gentle Bezier curve, 'straight' uses a linear radial interpolation (preferred for returns)
            if (mode === 'straight') {
                const startR = Math.hypot(curX, curY);
                const endR = targetRadius;
                const dir = (endR < startR) ? -1 : 1; // inward or outward

                const stepLine = (now) => {
                    const tRaw = Math.min(1, (now - startTime) / duration);
                    const t = easeInQuad(tRaw); // ease-in for falling motion

                    // linear interpolation of radius
                    const r = startR + (endR - startR) * t;
                    const ix = Math.cos(angle) * r;
                    const iy = Math.sin(angle) * r;

                    electronElem.style.left = `calc(50% + ${ix}px)`;
                    electronElem.style.top = `calc(50% + ${iy}px)`;

                    if (tRaw < 1) requestAnimationFrame(stepLine);
                    else {
                        electronElem.dataset.shellIndex = toShell;
                        electronElem.style.animation = `orbit-shell-${toShell} ${5 + toShell * 2}s linear infinite`;
                        try { electronElem.dataset.angle = angle; } catch(_) {}
                        resolve();
                    }
                };
                requestAnimationFrame(stepLine);

                // safety fallback
                setTimeout(() => {
                    try {
                        electronElem.dataset.shellIndex = toShell;
                        electronElem.style.animation = `orbit-shell-${toShell} ${5 + toShell * 2}s linear infinite`;
                        electronElem.style.left = `calc(50% + ${targetX}px)`;
                        electronElem.style.top = `calc(50% + ${targetY}px)`;
                        electronElem.dataset.angle = angle;
                    } catch(_) {}
                    resolve();
                }, duration + 120);

            } else {
                // arc mode (previous Bezier implementation)
                const startRadius = Math.hypot(curX, curY);
                const midAngle = angle + (Math.PI / 8) * (Math.random() - 0.5); // small angle drift ±22.5°
                const midRadius = Math.max(20, (startRadius + targetRadius) / 2);
                const cx = Math.cos(midAngle) * midRadius;
                const cy = Math.sin(midAngle) * midRadius;

                const stepArc = (now) => {
                    const tRaw = Math.min(1, (now - startTime) / duration);
                    const t = easeOutCubic(tRaw);

                    // Quadratic Bezier interpolation in Cartesian coordinates
                    const ix = (1 - t) * (1 - t) * curX + 2 * (1 - t) * t * cx + t * t * targetX;
                    const iy = (1 - t) * (1 - t) * curY + 2 * (1 - t) * t * cy + t * t * targetY;

                    electronElem.style.left = `calc(50% + ${ix}px)`;
                    electronElem.style.top = `calc(50% + ${iy}px)`;

                    if (tRaw < 1) requestAnimationFrame(stepArc);
                    else {
                        // persist final state
                        electronElem.dataset.shellIndex = toShell;
                        electronElem.style.animation = `orbit-shell-${toShell} ${5 + toShell * 2}s linear infinite`;
                        try { electronElem.dataset.angle = angle; } catch(_) {}
                        resolve();
                    }
                };

                requestAnimationFrame(stepArc);

                // safety fallback in case rAF stalls
                setTimeout(() => {
                    try {
                        electronElem.dataset.shellIndex = toShell;
                        electronElem.style.animation = `orbit-shell-${toShell} ${5 + toShell * 2}s linear infinite`;
                        electronElem.style.left = `calc(50% + ${targetX}px)`;
                        electronElem.style.top = `calc(50% + ${targetY}px)`;
                        electronElem.dataset.angle = angle;
                    } catch (_) {}
                    resolve();
                }, duration + 120);
            }
        } catch (err) {
            resolve();
        }
    });
}

function scheduleReturn(fromShell, toShell, electronElem) {
    // attempt to resolve missing fromShell gracefully
    if (fromShell === undefined || fromShell === null || !Number.isInteger(fromShell)) {
        try {
            if (electronElem && electronElem.dataset && Number.isFinite(Number(electronElem.dataset.shellIndex))) {
                fromShell = Number(electronElem.dataset.shellIndex);
                console.log('scheduleReturn: inferred fromShell from element dataset =>', fromShell);
            } else if (document.body.getAttribute('data-drag-from')) {
                const b = Number(document.body.getAttribute('data-drag-from'));
                if (Number.isFinite(b)) { fromShell = b; console.log('scheduleReturn: inferred fromShell from bodyAttr =>', fromShell); }
            }
        } catch (err) { /* ignore */ }
    }

    if (fromShell === undefined || fromShell === null || !Number.isInteger(fromShell)) {
        console.warn('scheduleReturn aborted: cannot determine origin shell for toShell', toShell);
        return;
    }

    // compute lifetime inversely proportional to energy difference (shorter for larger ΔE)
    const Ei = Math.abs(shell_energy_level(fromShell + 1));
    const Ef = Math.abs(shell_energy_level(toShell + 1));
    const delta = Math.abs(Ef - Ei) || 0.1;
    const delay = Math.max(400, Math.min(3000, Math.round(1200 / delta)));

    console.log('scheduling return in', delay, 'ms for transition', toShell, '->', fromShell);

    setTimeout(() => {
        // if the target shell has no electrons anymore, abort
        if (!atom.electrons[toShell] || atom.electrons[toShell] <= 0) return;

        // Instant snap-back (no animation): update counts and emit radiation immediately
        if (atom.electrons[toShell] && atom.electrons[toShell] > 0) {
            atom.electrons[toShell]--;
            atom.electrons[fromShell]++;
            const Ei = shell_energy_level(fromShell + 1);
            const Ef = shell_energy_level(toShell + 1);
            const energy = Math.abs(Ef - Ei);
            const wavelength = 1240 / energy;
            console.log('scheduled snap-return (instant):', toShell, '->', fromShell, 'energy', energy.toFixed(3), 'eV', 'wavelength', Math.round(wavelength));
            emitRadiation(toShell, fromShell);
            stability_ions(atom);
            renderAtom();
        }
    }, delay);
}

function renderVisualizer() {
    const playground = document.querySelector(".visual-playground");
    
    playground.style.background = 'transparent';
    
    playground.querySelectorAll(".shell, .electron").forEach(el => el.remove());

    atom.electrons.forEach((electronCount, shellIndex) => {
        const radius = computeShellRadius(shellIndex);

        const shellDiv = document.createElement("div");
        shellDiv.className = "shell";
        shellDiv.style.width = `${radius * 2}px`;
        shellDiv.style.height = `${radius * 2}px`;
        shellDiv.style.top = `50%`;
        shellDiv.style.left = `50%`;
        shellDiv.dataset.shellIndex = shellIndex;
        playground.appendChild(shellDiv);

        // store shell radius for pointer-based drop detection
        shellDiv.dataset.radius = radius; 

        for (let i = 0; i < electronCount; i++) {
            const electronDiv = document.createElement("div");
            electronDiv.className = "electron";
            electronDiv.draggable = true;
            electronDiv.dataset.shellIndex = shellIndex;

            const angle = (360 / electronCount) * i;
            const angleRad = (angle * Math.PI) / 180;
            const x = Math.cos(angleRad) * radius;
            const y = Math.sin(angleRad) * radius;
            
            electronDiv.style.left = `calc(50% + ${x}px)`;
            electronDiv.style.top = `calc(50% + ${y}px)`;
            
            // Slower animation speed
            electronDiv.style.animation = `orbit-shell-${shellIndex} ${5 + shellIndex * 2}s linear infinite`;
            electronDiv.style.transformOrigin = `${-x}px ${-y}px`;
            
            // Drag events
            electronDiv.addEventListener('dragstart', (e) => {
                draggedElectron = electronDiv;
                sourceShell = parseInt(electronDiv.dataset.shellIndex);
                const originShell = sourceShell; // capture origin at drag start
                // store origin on body so drop handlers can always read it
                try { document.body.setAttribute('data-drag-from', sourceShell); } catch(_) {}
                electronDiv.style.opacity = '0.5';
                try {
                    e.dataTransfer.setData('text/plain', sourceShell.toString());
                    e.dataTransfer.effectAllowed = 'move';
                    if (e.dataTransfer.setDragImage) {
                        e.dataTransfer.setDragImage(electronDiv, 5, 5);
                    }
                } catch (err) {
                    // ignore in restricted environments
                }

                // Attach a one-time mouseup fallback in case native drop doesn't fire
                const onMouseUpFallback = (ev) => {
                    // debug
                    console.log('mouseup fallback fired at', ev.clientX, ev.clientY, 'from', sourceShell);
                    // find nearest shell at the mouse position
                    const rect = playground.getBoundingClientRect();
                    const centerX = rect.left + rect.width / 2;
                    const centerY = rect.top + rect.height / 2;
                    const dx = ev.clientX - centerX;
                    const dy = ev.clientY - centerY;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    const shells = Array.from(playground.querySelectorAll('.shell'));
                    let found = null;
                    let minDiff = Infinity;
                    for (const sh of shells) {
                        const r = parseFloat(sh.dataset.radius);
                        if (!isNaN(r)) {
                            const diff = Math.abs(dist - r);
                            if (diff < minDiff) {
                                minDiff = diff;
                                found = sh;
                            }
                        }
                    }
                    if (minDiff <= 35 && found) {
                        const targetShell = parseInt(found.dataset.shellIndex);
                        if (originShell !== null && originShell !== targetShell) {
                            console.log('mouseup fallback: moving from', originShell, 'to', targetShell);
                            const keepPlaced = !!ev.altKey;
                            moveElectron(originShell, targetShell, {clientX: ev.clientX, clientY: ev.clientY, permanent: keepPlaced});
                            if (!keepPlaced && targetShell > originShell) {
                                scheduleReturn(originShell, targetShell, draggedElectron);
                            }
                        }
                    }
                    // clear highlights
                    document.querySelectorAll('.shell').forEach(s => {
                        s.style.borderColor = 'rgba(255,255,255,0.3)';
                        s.style.borderWidth = '1px';
                    });

                    // cleanup
                    draggedElectron = null;
                    sourceShell = null;
                    try { document.body.removeAttribute('data-drag-from'); } catch(_) {}
                    // cleanup the listener reference we stored on element
                    if (electronDiv._onMouseUpFallback) {
                        document.removeEventListener('mouseup', electronDiv._onMouseUpFallback);
                        delete electronDiv._onMouseUpFallback;
                    }
                    document.removeEventListener('mouseup', onMouseUpFallback);
                };
                // store reference so we can remove it reliably in dragend
                electronDiv._onMouseUpFallback = onMouseUpFallback;
                document.addEventListener('mouseup', onMouseUpFallback);

                // debug
                console.log('dragstart from shell', sourceShell);
            });
            
            electronDiv.addEventListener('dragend', (e) => {
                electronDiv.style.opacity = '1';
                draggedElectron = null;
                sourceShell = null;
                try { document.body.removeAttribute('data-drag-from'); } catch(_) {}
                // clear any highlighted shells
                document.querySelectorAll('.shell').forEach(s => {
                    s.style.borderColor = 'rgba(255,255,255,0.3)';
                    s.style.borderWidth = '1px';
                });
                // remove fallback if still attached
                if (electronDiv._onMouseUpFallback) {
                    document.removeEventListener('mouseup', electronDiv._onMouseUpFallback);
                    delete electronDiv._onMouseUpFallback;
                }
                console.log('dragend');
            });
            
            playground.appendChild(electronDiv);
        }
    });
}

function updateInfoPanel() {
    const infoPanel = document.querySelector('.info-panel');
    if (!infoPanel) return;

    const elementName = get_element_name(atom.protons);
    const charge = calculate_charge(atom);
    const totalElectrons = total_electrons(atom);
    const massNumber = atom.protons + atom.neutrons;

    let valencyHTML = '';
    if (charge === 0 && status_nucleus_stability === "Stable") {
        const lastShellNumber = atom.electrons.length;
        const atomValency = valency(atom, lastShellNumber);
        valencyHTML = `
            <div class="info-item">
                <span class="info-label">Valency:</span>
                <span class="info-value">${atomValency}</span>
            </div>
        `;
    }

    let shellInfoHTML = '';
    for (let i = 0; i < atom.electrons.length; i++) {
        let shellNumber = i + 1;
        let electrons = atom.electrons[i];
        let energy = shell_energy_level(shellNumber).toFixed(2);
        let velocity = (electron_velocity(shellNumber) / 1000000).toFixed(2);
        
        shellInfoHTML += `
            <div class="shell-info-item">
                <strong>Shell ${shellNumber}:</strong> ${electrons} electron${electrons !== 1 ? 's' : ''}
                <div class="shell-details">
                    Energy: ${energy} eV | Velocity: ${velocity} × 10⁶ m/s
                </div>
            </div>
        `;
    }

    infoPanel.innerHTML = `
        <h2>Atom Information</h2>
        <div class="info-section">
            <div class="info-item">
                <span class="info-label">Element:</span>
                <span class="info-value">${elementName ? elementName.charAt(0).toUpperCase() + elementName.slice(1) : 'Unknown'}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Atomic Number (Z):</span>
                <span class="info-value">${atom.protons}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Mass Number (A):</span>
                <span class="info-value">${massNumber}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Protons:</span>
                <span class="info-value">${atom.protons}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Neutrons:</span>
                <span class="info-value">${atom.neutrons}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Electrons:</span>
                <span class="info-value">${totalElectrons}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Charge:</span>
                <span class="info-value ${charge > 0 ? 'positive' : charge < 0 ? 'negative' : 'neutral'}">${charge > 0 ? '+' : ''}${charge}</span>
            </div>
            ${valencyHTML}
        </div>
        
        <div class="stability-section">
            <h3>Stability</h3>
            <div class="info-item">
                <span class="info-label">Nuclear:</span>
                <span class="stability-badge ${status_nucleus_stability.includes('Stable') ? 'stable' : status_nucleus_stability.includes('Critical') ? 'critical' : 'unstable'}">${status_nucleus_stability}</span>
            </div>
            <div class="info-item">
                <span class="info-label">Ion:</span>
                <span class="stability-badge ${status_ion_stability.includes('Stable') ? 'stable' : status_ion_stability.includes('Critical') ? 'critical' : 'unstable'}">${status_ion_stability}</span>
            </div>
        </div>
        
        <div class="shells-section">
            <h3>Electron Shells</h3>
            ${shellInfoHTML}
        </div>
        
        <div class="instructions-section">
            <h3>💡 Tip</h3>
            <p style="color: #b0b0b0; font-size: 0.9rem; line-height: 1.6;">
                Drag electrons between shells to see photon emission! When electrons drop to lower energy levels, they emit light. 🌟
            </p>
            <p style="color: #b0b0b0; font-size: 0.85rem; line-height: 1.5; margin-top:8px;">
                Hold <strong>Alt</strong> while dropping to <strong>place an electron permanently</strong> in that shell. Example (Hydrogen): Alt-drop the electron from <em>shell 1 → shell 2</em> to set it in n=2, then drag from <em>shell 2 → shell 3</em> and release (no Alt) — the return transition <strong>3 → 2</strong> produces a visible photon (H-alpha, ~656 nm, red). 🔴
            </p>
        </div>
    `;
}

function moveElectron(fromShell, toShell, pos) {
    console.log('moveElectron called from', fromShell, 'to', toShell, 'pos', pos);
    if (fromShell === toShell) return;
    if (!Number.isInteger(fromShell) || !Number.isInteger(toShell)) return;
    if (!atom.electrons[fromShell] || atom.electrons[fromShell] <= 0) return;
    while (toShell >= atom.electrons.length) atom.electrons.push(0);

    // show a small pulse at drop position if provided
    if (pos && typeof pos.clientX === 'number') {
        try {
            const playground = document.querySelector('.visual-playground');
            const rect = playground.getBoundingClientRect();
            const pulse = document.createElement('div');
            pulse.className = 'drop-pulse';
            pulse.style.cssText = `
                position: absolute;
                left: ${pos.clientX - rect.left}px;
                top: ${pos.clientY - rect.top}px;
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background: rgba(255,215,0,0.9);
                transform: translate(-50%, -50%) scale(0.2);
                animation: dropPulse 0.7s ease-out forwards;
                pointer-events: none;
                z-index: 120;
            `;
            playground.appendChild(pulse);
            setTimeout(() => pulse.remove(), 900);
        } catch (err) { /* ignore */ }
    }

    atom.electrons[fromShell]--;
    atom.electrons[toShell]++;

    let Ei = shell_energy_level(fromShell + 1);
    let Ef = shell_energy_level(toShell + 1);

    console.log("Electron transition:");
    console.log("From shell:", fromShell + 1, "Ei:", Ei, "eV");
    console.log("To shell:", toShell + 1, "Ef:", Ef, "eV");

    if (toShell < fromShell) {
        const energy = Math.abs(Ef - Ei);
        console.log("⚡ Radiation emitted:", energy, "eV");
        emitRadiation(fromShell, toShell);
    } else {
        const energy = Math.abs(Ef - Ei);
        console.log("⚡ Energy absorbed:", energy, "eV");
        showInfoMessage(`⚡ Energy absorbed: ${energy.toFixed(2)} eV`, '#89c2ff');
    }

    stability_ions(atom);
    renderAtom();

    // If permanent placement was requested, mark the placed electron so subsequent drags can pick it up reliably
    try {
        if (pos && pos.permanent) {
            // pick an electron element in the target shell (the last one is likely the one placed)
            const el = document.querySelectorAll(`.electron[data-shell-index="${toShell}"]`);
            if (el && el.length > 0) {
                const placed = el[el.length - 1];
                // store as a recent element to assist fallbacks
                draggedElectron = placed;
                sourceShell = toShell;
                try { document.body.setAttribute('data-drag-from', String(toShell)); } catch(_) {}
                console.log('permanent placement: registered element at shell', toShell);
                try { showInfoMessage(`Placed electron in shell ${toShell + 1}`, '#89ff89', 1500); } catch(_) {}
            }
        }
    } catch (err) { /* ignore */ }
}

// EDITOR FUNCTIONALITY
const add_proton_button = document.querySelector(".add-proton");
const add_electron_button = document.querySelector(".add-electron");
const add_neutron_button = document.querySelector(".add-neutron");
const add_shell_button = document.querySelector(".add-shell");

add_proton_button.addEventListener("click", () => {
    if (atom.protons < atom.max_protons) {
        atom.protons++;
        stability_neutrons(atom);
        stability_ions(atom);
        renderAtom();
    }
});

add_neutron_button.addEventListener("click", () => {
    atom.neutrons++;
    stability_neutrons(atom);
    renderAtom();
});

add_shell_button.addEventListener("click", () => {
    atom.electrons.push(0);
    renderAtom();
})

add_electron_button.addEventListener("click", () => {
    // Auto-fill logic: add electron to the first unfilled shell
    let addedToExisting = false;
    
    for (let i = 0; i < atom.electrons.length; i++) {
        let capacity = shell_capacity(i + 1);
        if (atom.electrons[i] < capacity) {
            atom.electrons[i]++;
            addedToExisting = true;
            console.log(`Electron added to shell ${i + 1}`);
            break;
        }
    }
    
    if (!addedToExisting) {
        atom.electrons.push(1);
        console.log(`New shell ${atom.electrons.length} created with 1 electron`);
    }

    stability_ions(atom);
    renderAtom();
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes orbit-shell-0 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes orbit-shell-1 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes orbit-shell-2 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes orbit-shell-3 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes orbit-shell-4 {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        @keyframes radiate {
            0% { 
                width: 20px; 
                height: 20px; 
                opacity: 1;
                box-shadow: 0 0 20px 6px rgba(255,215,0,0.6);
                transform: translate(-50%, -50%) scale(1);
            }
            100% { 
                width: 420px; 
                height: 420px; 
                opacity: 0;
                box-shadow: 0 0 50px 20px rgba(255,215,0,0);
                transform: translate(-50%, -50%) scale(1.8);
            }
        }
        @keyframes dropPulse {
            0% { transform: translate(-50%, -50%) scale(0.2); opacity: 1; }
            100% { transform: translate(-50%, -50%) scale(2.2); opacity: 0; }
        }
        @keyframes fadeOut {
            0% { opacity: 1; transform: translateX(-50%) translateY(0); }
            100% { opacity: 0; transform: translateX(-50%) translateY(-30px); }
        }
        .electron {
            cursor: grab;
        }
        .electron:active {
            cursor: grabbing;
        }
    `;
    document.head.appendChild(style);
    
    // Setup pointer-based drop handling on the playground for reliable drag/drop
    const playground = document.querySelector(".visual-playground");
    if (playground) {
        let highlightedShell = null;
        playground.addEventListener('dragover', (e) => {
            e.preventDefault();
            const rect = playground.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const dx = e.clientX - centerX;
            const dy = e.clientY - centerY;
            const dist = Math.sqrt(dx*dx + dy*dy);
            const shells = Array.from(playground.querySelectorAll('.shell'));
            let found = null;
            // pick the closest shell to the pointer (avoid multiple highlights)
            let minDiff = Infinity;
            for (const sh of shells) {
                const r = parseFloat(sh.dataset.radius);
                if (!isNaN(r)) {
                    const diff = Math.abs(dist - r);
                    if (diff < minDiff) {
                        minDiff = diff;
                        found = sh;
                    }
                }
            }
            // threshold to consider a shell "under" the pointer
            if (minDiff > 35) {
                found = null;
            }

            // debug
            // console.log('dragover dist', Math.round(dist), 'nearest diff', Math.round(minDiff), 'found', found ? found.dataset.shellIndex : 'none');

            if (highlightedShell && highlightedShell !== found) {
                highlightedShell.style.borderColor = 'rgba(255,255,255,0.3)';
                highlightedShell.style.borderWidth = '1px';
                highlightedShell = null;
            }
            if (found && found !== highlightedShell) {
                found.style.borderColor = 'rgba(255,215,0,0.8)';
                found.style.borderWidth = '2px';
                highlightedShell = found;
            }
        });
        playground.addEventListener('dragleave', () => {
            if (highlightedShell) {
                highlightedShell.style.borderColor = 'rgba(255,255,255,0.3)';
                highlightedShell.style.borderWidth = '1px';
                highlightedShell = null;
            }
        });
        playground.addEventListener('drop', (e) => {
            e.preventDefault();
            console.log('drop event at', e.clientX, e.clientY, 'highlightedShell', highlightedShell ? highlightedShell.dataset.shellIndex : 'none');
            if (highlightedShell) {
                const targetShell = parseInt(highlightedShell.dataset.shellIndex);
                let fromShell = null;
                let resolvedBy = null;

                // Prefer live dragged element first (reflects any Alt-placement done mid-drag)
                if (draggedElectron) {
                    try {
                        const n = Number(draggedElectron.dataset.shellIndex);
                        if (Number.isFinite(n)) { fromShell = n; resolvedBy = 'draggedElement'; }
                    } catch (err) { /* ignore */ }
                }

                // Then try body attribute (set during dragstart/keepDom)
                if (fromShell === null) {
                    try {
                        const b = document.body.getAttribute('data-drag-from');
                        const n = Number(b);
                        if (Number.isFinite(n)) { fromShell = n; resolvedBy = 'bodyAttr'; }
                    } catch (err) { /* ignore */ }
                }

                // If body attribute pointed to an empty shell or looks stale, attempt to resolve via elementFromPoint at drop coords
                if ((fromShell === null || !atom.electrons[fromShell] || atom.electrons[fromShell] <= 0) && typeof e.clientX === 'number') {
                    try {
                        let el = document.elementFromPoint(e.clientX, e.clientY);
                        while (el && !el.classList.contains('electron')) el = el.parentElement;
                        if (el && el.classList.contains('electron')) {
                            const n = Number(el.dataset.shellIndex);
                            if (Number.isFinite(n)) { fromShell = n; resolvedBy = 'elementFromPoint'; }
                        }
                    } catch (err) { /* ignore */ }
                }

                // Then try dataTransfer if it's still valid
                if (fromShell === null) {
                    try {
                        if (e.dataTransfer && e.dataTransfer.getData) {
                            const data = e.dataTransfer.getData('text/plain');
                            const n = Number(data);
                            if (Number.isFinite(n)) { fromShell = n; resolvedBy = 'dataTransfer'; }
                        }
                    } catch (err) { /* ignore */ }
                }

                // Last-resort use sourceShell variable
                if (fromShell === null && Number.isFinite(sourceShell)) {
                    fromShell = sourceShell;
                    resolvedBy = 'sourceShellVar';
                }

                // If resolved candidate points to an empty shell, try dragged element as fallback
                if (Number.isFinite(fromShell) && (!atom.electrons[fromShell] || atom.electrons[fromShell] <= 0) && draggedElectron) {
                    try {
                        const n = Number(draggedElectron.dataset.shellIndex);
                        if (Number.isFinite(n)) { fromShell = n; resolvedBy = 'draggedElement-fallback'; }
                    } catch (err) { /* ignore */ }
                }

                console.log('drop source resolved by', resolvedBy, '=>', fromShell);

                if (fromShell !== null && Number.isFinite(fromShell) && fromShell !== targetShell) {
                    const keepPlaced = !!e.altKey; // hold Alt to permanently place
                    moveElectron(fromShell, targetShell, {clientX: e.clientX, clientY: e.clientY, permanent: keepPlaced});
                    if (!keepPlaced && targetShell > fromShell) {
                        // schedule a natural return animation instead of brute-force immediate move
                        // Use straight radial return so the electron falls back in a straight line
                        scheduleReturn(fromShell, targetShell, draggedElectron);
                    }
                } else {
                    console.warn('Drop ignored: could not resolve valid source shell. Candidates:', {
                        dataTransfer: (() => { try { return e.dataTransfer.getData('text/plain'); } catch(_) { return null } })(),
                        bodyAttr: document.body.getAttribute('data-drag-from'),
                        dragged: draggedElectron ? draggedElectron.dataset.shellIndex : null,
                        sourceShell
                    });
                }

                highlightedShell.style.borderColor = 'rgba(255,255,255,0.3)';
                highlightedShell.style.borderWidth = '1px';
                highlightedShell = null;
            }
            sourceShell = null;
            try { document.body.removeAttribute('data-drag-from'); } catch(_) {}
        });
    }

    stability_neutrons(atom);
    stability_ions(atom);
    renderAtom();
});
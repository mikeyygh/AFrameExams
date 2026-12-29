// Helper: create a shape and attach it to a parent
function make(parent, tag, attrs) {
  const el = document.createElement(tag);
  for (const name in attrs) el.setAttribute(name, attrs[name]);
  parent.appendChild(el);
  return el;
}
function box(parent, w, h, d, pos, color) {
  return make(parent, 'a-box', { width: w, height: h, depth: d, position: pos, color: color });
}
function rod(parent, r, h, pos, color) {
  return make(parent, 'a-cylinder', { radius: r, height: h, position: pos, color: color, 'segments-radial': 8 });
}
function ball(parent, r, pos, color) {
  return make(parent, 'a-sphere', { radius: r, position: pos, color: color, 'segments-width': 8, 'segments-height': 6 });
}

// Text drawn on a canvas, so no font is downloaded from another site
AFRAME.registerComponent('label', {
  schema: { text: { type: 'string' }, width: { default: 3 }, height: { default: 0.6 } },
  init: function () {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = Math.round(1024 * this.data.height / this.data.width);
    const pen = canvas.getContext('2d');
    pen.fillStyle = '#4A2A12';
    pen.fillRect(0, 0, canvas.width, canvas.height);
    pen.fillStyle = '#FFE7A8';
    pen.font = 'bold ' + Math.min(canvas.height * 0.65, 90) + 'px Georgia';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.fillText(this.data.text, 512, canvas.height / 2);
    this.el.setObject3D('mesh', new THREE.Mesh(
      new THREE.PlaneGeometry(this.data.width, this.data.height),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas) })));
  }
});

AFRAME.registerComponent('bedroom', {
  init: function () {
    const el = this.el;
    box(el, 2.2, 0.4, 1.6, '1.2 0.4 -1.2', '#5C3317');     // bed base
    box(el, 2.1, 0.25, 1.5, '1.2 0.725 -1.2', '#FFFFFF');  // mattress
    box(el, 0.5, 0.15, 1.1, '2 0.925 -1.2', '#1E6F8C');    // pillow
    box(el, 0.1, 1.2, 1.6, '2.25 0.8 -1.2', '#5C3317');    // headboard
    box(el, 0.6, 0.6, 0.6, '1.9 0.5 0.2', '#8B5A2B');      // side table
    rod(el, 0.03, 0.35, '1.9 0.975 0.2', '#C9A227');       // lamp stand
    make(el, 'a-cone', { position: '1.9 1.3 0.2', 'radius-bottom': 0.22, 'radius-top': 0.12, height: 0.3, color: '#FFE7A8' });
    make(el, 'a-circle', { position: '0 0.21 0.6', rotation: '-90 0 0', radius: 0.9, color: '#A23B2A' }); // rug
    box(el, 1.8, 2, 0.5, '1.2 1.2 2', '#6B3E1F');          // wardrobe
  }
});

AFRAME.registerComponent('resort-pool', {
  init: function () {
    const el = this.el;
    make(el, 'a-plane', { rotation: '-90 0 0', position: '0 0.05 0', width: 12, height: 8,
      material: 'src: textures/water.jpg; repeat: 4 3; opacity: 0.9', 'moving-water': '' });
    [[12.8, 0.4, '0 0.15 -4.2'], [12.8, 0.4, '0 0.15 4.2'], [0.4, 8, '-6.2 0.15 0'], [0.4, 8, '6.2 0.15 0']]
      .forEach(e => box(el, e[0], 0.3, e[1], e[2], '#EDE6D6'));
    [-9, 9].forEach(x => [-2, 2].forEach(z => {            // loungers
      box(el, 2, 0.15, 0.8, `${x} 0.35 ${z}`, '#1E6F8C');
      box(el, 1.8, 0.3, 0.6, `${x} 0.15 ${z}`, '#8B5A2B');
    }));
    [-9, 9].forEach(x => {                                 // umbrellas
      rod(el, 0.06, 2.6, `${x} 1.3 0`, '#FFFFFF');
      make(el, 'a-cone', { position: `${x} 2.8 0`, 'radius-bottom': 1.8, 'radius-top': 0, height: 0.6, 'segments-radial': 8, color: '#D9534F' });
    });
  }
});

AFRAME.registerComponent('moving-water', {
  tick: function (time) {
    const mesh = this.el.getObject3D('mesh');
    if (mesh && mesh.material.map) mesh.material.map.offset.set(time * 0.00003, time * 0.00005);
    this.el.object3D.position.y = 0.08 + Math.sin(time * 0.002) * 0.02;
  }
});

AFRAME.registerComponent('garden', {
  init: function () {
    const el = this.el;
    make(el, 'a-circle', { rotation: '-90 0 0', position: '0 0.02 0', radius: 4.5, color: '#4F8A3C' });
    rod(el, 1.4, 0.5, '0 0.25 0', '#CFC8B8');              // fountain basin
    rod(el, 1.25, 0.05, '0 0.52 0', '#3FB0D8');
    rod(el, 0.18, 1.2, '0 1.1 0', '#CFC8B8');
    for (let i = 0; i < 16; i++) {                         // falling water drops
      const a = i * Math.PI / 4, drop = ball(el, 0.07, '0 1.8 0', '#AEE6F5');
      drop.setAttribute('animation__out', { property: 'position', from: '0 1.9 0',
        to: `${Math.cos(a)} 0.55 ${Math.sin(a)}`, dur: 1200, delay: i * 75, loop: true, easing: 'easeInQuad' });
    }
    const colors = ['#E63950', '#FFD23F', '#B5479B'];
    for (let i = 0; i < 18; i++) {                         // flowers
      const a = i * Math.PI / 9, x = Math.cos(a) * 3.6, z = Math.sin(a) * 3.6;
      rod(el, 0.03, 0.4, `${x} 0.2 ${z}`, '#2E6B2A');
      ball(el, 0.13, `${x} 0.45 ${z}`, colors[i % 3]);
    }
    [-2.5, 2.5].forEach(x => {                             // benches
      box(el, 0.6, 0.1, 1.6, `${x} 0.5 0`, '#8B5A2B');
      box(el, 0.4, 0.45, 1.4, `${x} 0.23 0`, '#5C3317');
    });
  }
});

AFRAME.registerComponent('palm', {
  init: function () {
    rod(this.el, 0.18, 4, '0 2 0', '#8A6A44');
    const crown = make(this.el, 'a-entity', { position: '0 4 0',
      animation: { property: 'rotation', from: '0 0 -4', to: '0 0 4', dir: 'alternate', loop: true, dur: 2500, easing: 'easeInOutSine' } });
    for (let i = 0; i < 6; i++) {
      const arm = make(crown, 'a-entity', { rotation: `0 ${i * 60} 0` });
      box(arm, 1.8, 0.05, 0.45, '0.8 -0.15 0', '#2F7D32').setAttribute('rotation', '0 0 -20');
    }
    ball(crown, 0.2, '0.15 -0.2 0.15', '#6B4A1F');
  }
});

AFRAME.registerComponent('cloud', {
  init: function () {
    [[0, 0, 1.5], [1.6, -0.2, 1.1], [-1.6, -0.3, 1]].forEach(p => ball(this.el, p[2], `${p[0]} ${p[1]} 0`, '#FFFFFF'));
  },
  tick: function (time, delta) {
    const p = this.el.object3D.position;
    p.x += delta * 0.0006;
    if (p.x > 30) p.x = -30;
  }
});

// Menu, information panels and day/night
const facts = {
  reception: 'Reception: check in here. Open day and night.',
  restaurant: 'Restaurant: Ghanaian and continental meals under the thatched roof.',
  chalets: 'Chalets: private rooms. The door opens as you come close.',
  pool: 'Pool: swim, or relax on a lounger under an umbrella.',
  garden: 'Garden: fountain, flowers and benches for quiet evenings.'
};

window.addEventListener('DOMContentLoaded', () => {
  const scene = document.querySelector('a-scene');
  const info = document.getElementById('info');
  const show = key => { info.hidden = !facts[key]; info.textContent = facts[key] || ''; };

  // Clickable signs beside each facility
  [['reception', '2.6 1.4 15.5'], ['restaurant', '-3 1.4 11.5'], ['chalets', '3 1.4 4'],
   ['pool', '4 1.4 -12'], ['garden', '-4 1.4 -5']].forEach(s => {
    const sign = make(scene, 'a-entity', { class: 'clickable', position: s[1],
      label: { text: s[0].toUpperCase(), width: 1.4, height: 0.4 } });
    rod(scene, 0.05, 1.2, s[1].replace(' 1.4 ', ' 0.6 '), '#5C3317');
    sign.addEventListener('click', () => show(s[0]));
    sign.addEventListener('mouseenter', () => sign.object3D.scale.set(1.2, 1.2, 1.2));
    sign.addEventListener('mouseleave', () => sign.object3D.scale.set(1, 1, 1));
  });

  document.querySelectorAll('[data-go]').forEach(button => button.addEventListener('click', () => {
    const [x, z, turn = 0] = button.dataset.go.split(' ').map(Number);
    const rig = document.getElementById('rig'), camera = rig.querySelector('a-camera');
    rig.object3D.position.set(x, 0, z);
    rig.object3D.rotation.y = THREE.MathUtils.degToRad(turn === 90 ? -90 : turn);
    camera.object3D.position.set(0, 1.6, 0);          // undo any walking
    const look = camera.components['look-controls'];
    look.yawObject.rotation.y = 0;
    look.pitchObject.rotation.x = 0;
    show(button.dataset.info);
    button.blur();
  }));

  let night = false;
  document.getElementById('night').addEventListener('click', () => {
    night = !night;
    document.getElementById('sky').setAttribute('color', night ? '#0B1A3A' : '#87CEEB');
    document.getElementById('ambient').setAttribute('light', 'intensity', night ? 0.5 : 2.2);
    document.getElementById('sun').setAttribute('light', 'intensity', night ? 0.2 : 1.4);
    document.querySelectorAll('.lamp').forEach(l => l.setAttribute('light', 'intensity', night ? 7 : 0));
  });
});

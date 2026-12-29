// A few people and a daytime sun (uses make, box, rod and ball from resort.js)
AFRAME.registerComponent('person', {
  schema: { shirt: { default: '#1E6F8C' }, sitting: { default: false } },
  init: function () {
    const el = this.el, skin = '#7A4A2B', trousers = '#2F2F3A';
    const hip = this.data.sitting ? 0.75 : 0.85;
    [-0.13, 0.13].forEach(x => {
      if (this.data.sitting) {
        box(el, 0.18, 0.16, 0.5, `${x} 0.75 0.22`, trousers);   // thigh
        box(el, 0.16, 0.72, 0.16, `${x} 0.36 0.42`, trousers);  // shin
      } else {
        box(el, 0.18, 0.85, 0.2, `${x} 0.425 0`, trousers);     // leg
      }
    });
    box(el, 0.5, 0.65, 0.26, `0 ${hip + 0.33} 0`, this.data.shirt);
    [-0.32, 0.32].forEach(x => rod(el, 0.06, 0.6, `${x} ${hip + 0.33} 0`, skin));
    ball(el, 0.2, `0 ${hip + 0.88} 0`, skin);
    ball(el, 0.19, `0 ${hip + 0.97} -0.04`, '#1A1110');            // hair
    [-0.07, 0.07].forEach(x => ball(el, 0.028, `${x} ${hip + 0.9} 0.19`, '#111111'));
  }
});

// Turns to look at the visitor
AFRAME.registerComponent('face-visitor', {
  tick: function () {
    const camera = this.el.sceneEl.camera;
    if (!camera) return;
    const eye = camera.getWorldPosition(new THREE.Vector3()), me = this.el.object3D;
    me.rotation.y = Math.atan2(eye.x - me.position.x, eye.z - me.position.z);
  }
});

// Strolls up and down the path
AFRAME.registerComponent('stroll', {
  tick: function (time) {
    const t = time * 0.00015, me = this.el.object3D;
    me.position.z = 3 + Math.sin(t) * 12;
    me.position.y = Math.abs(Math.sin(time * 0.006)) * 0.05;
    me.rotation.y = Math.cos(t) > 0 ? 0 : Math.PI;
  }
});

// Head and shoulders going round the pool
AFRAME.registerComponent('swimmer', {
  init: function () {
    ball(this.el, 0.2, '0 0.42 0', '#7A4A2B');
    ball(this.el, 0.19, '0 0.51 -0.04', '#1A1110');
    box(this.el, 0.55, 0.2, 0.25, '0 0.15 0', '#E67E22');
  },
  tick: function (time) {
    const t = time * 0.0003, me = this.el.object3D;
    me.position.set(Math.cos(t) * 3.5, Math.sin(time * 0.003) * 0.05, -18 + Math.sin(t) * 2);
    me.rotation.y = -t;
  }
});

AFRAME.registerComponent('day-sun', {
  init: function () {
    const sun = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#FFD93B' }));
    this.el.setObject3D('mesh', sun);
  },
  tick: function () {
    // Sinks as evening comes, then disappears
    const sky = document.querySelector('[night-sky]');
    const m = sky ? sky.components['night-sky'].mix : 0;
    this.el.object3D.position.set(30, 38 - m * 70, -100);
    this.el.object3D.visible = m < 0.55;
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const scene = document.querySelector('a-scene');
  const add = attrs => make(scene, 'a-entity', attrs);
  add({ 'day-sun': '' });
  add({ person: 'shirt: #FFFFFF', position: '5 0 13.2', 'face-visitor': '' });       // receptionist
  add({ person: 'shirt: #C0392B; sitting: true', position: '-7.5 0 3.5', rotation: '0 -90 0' });
  add({ person: 'shirt: #27AE60', position: '0.8 0 3', stroll: '' });
  add({ swimmer: '' });
});

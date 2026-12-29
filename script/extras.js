// Moon, stars, light wires and a slow sunset
AFRAME.registerComponent('night-sky', {
  init: function () {
    const root = this.el.object3D;
    this.mix = 0;   // 0 = day, 1 = night

    this.moon = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12),
      new THREE.MeshBasicMaterial({ color: '#F4F1D8' }));
    this.moon.position.set(-35, 40, -100);

    // 400 stars drawn as one object, which is very fast
    const spots = [];
    for (let i = 0; i < 400; i++) {
      const around = Math.random() * Math.PI * 2, up = 0.08 + Math.random() * 1.4;
      spots.push(150 * Math.cos(up) * Math.cos(around), 150 * Math.sin(up), 150 * Math.cos(up) * Math.sin(around));
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(spots, 3));
    this.stars = new THREE.Points(geometry, new THREE.PointsMaterial(
      { color: '#FFFFFF', size: 2, sizeAttenuation: false, transparent: true }));
    root.add(this.moon, this.stars);

    // Wires that follow the same curve as the string lights
    [-2.1, 2.1].forEach(x => {
      const points = [];
      for (let z = 16; z >= -8; z -= 0.3) {
        const along = ((16 - z) % 6) / 6;
        points.push(new THREE.Vector3(x, 3.22 - Math.sin(along * Math.PI) * 0.45, z));
      }
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
        new THREE.LineBasicMaterial({ color: '#2B1A0E' })));
    });

    this.day = new THREE.Color('#87CEEB');
    this.sunset = new THREE.Color('#F28C50');
    this.night = new THREE.Color('#0B1A3A');
  },
  tick: function (time, delta) {
    // Creep towards day or night over about three seconds
    const step = delta / 3000;
    this.mix = isNight ? Math.min(this.mix + step, 1) : Math.max(this.mix - step, 0);
    const m = this.mix;

    const sky = document.getElementById('sky').getObject3D('mesh');
    if (sky) {
      if (m < 0.5) sky.material.color.lerpColors(this.day, this.sunset, m * 2);
      else sky.material.color.lerpColors(this.sunset, this.night, m * 2 - 1);
    }
    const setLight = (el, dayValue, nightValue) => {
      const light = el.getObject3D('light');
      if (light) light.intensity = dayValue + (nightValue - dayValue) * m;
    };
    setLight(document.getElementById('ambient'), 2.2, 0.5);
    setLight(document.getElementById('sun'), 1.4, 0.2);
    document.querySelectorAll('.lamp').forEach(l => setLight(l, 0, 7));

    this.moon.visible = this.stars.visible = m > 0.5;
    this.stars.material.opacity = (m - 0.5) * 2;
  }
});

// Guided tour: glides the visitor from one facility to the next
AFRAME.registerComponent('tour', {
  init: function () {
    // [stand at x, z] [look at x, z] caption
    this.stops = [
      [0, 27, 0, 18, 'Welcome to Golden Palm Resort.'],
      [2.9, 10, 5, 14, 'Reception: check in here.'],
      [-3, 7, -9, 6, 'Restaurant: dine under the thatched roof.'],
      [3, 0, 10, 0, 'Chalets: quiet private rooms.'],
      [-3, -4, -9, -8, 'Garden: fountain, flowers and benches.'],
      [0, -10, 0, -18, 'Pool: relax beside the ocean.']
    ];
    this.running = false;

    this.button = document.createElement('button');
    this.button.textContent = 'Guided tour';
    const menu = document.getElementById('menu');
    menu.appendChild(this.button);
    menu.addEventListener('click', e => {
      if (e.target === this.button) this.running ? this.stop() : this.start();
      else if (e.target.dataset.go) this.stop();   // any place button ends the tour
      e.target.blur();
    });
  },
  start: function () {
    const rig = document.getElementById('rig').object3D;
    const camera = document.querySelector('a-camera');
    const look = camera.components['look-controls'];
    camera.object3D.position.set(0, 1.6, 0);
    look.yawObject.rotation.y = 0;
    look.pitchObject.rotation.x = 0;
    this.rig = rig;
    this.next = 0;
    this.running = true;
    this.button.textContent = 'Stop tour';
    this.leg();
  },
  leg: function () {
    const [x, z, lookX, lookZ, caption] = this.stops[this.next];
    this.from = this.rig.position.clone();
    this.to = new THREE.Vector3(x, 0, z);
    this.fromTurn = this.rig.rotation.y;
    const turn = Math.atan2(x - lookX, z - lookZ) - this.fromTurn;
    this.turnBy = Math.atan2(Math.sin(turn), Math.cos(turn));   // shortest way round
    this.clock = 0;
    const info = document.getElementById('info');
    info.hidden = false;
    info.textContent = caption;
  },
  stop: function () {
    if (!this.running) return;
    this.running = false;
    this.button.textContent = 'Guided tour';
    document.getElementById('info').hidden = true;
  },
  tick: function (time, delta) {
    if (!this.running) return;
    this.clock += delta;
    const p = Math.min(this.clock / 4000, 1);       // 4 seconds to travel
    const smooth = p * p * (3 - 2 * p);
    this.rig.position.lerpVectors(this.from, this.to, smooth);
    this.rig.rotation.y = this.fromTurn + this.turnBy * smooth;
    if (this.clock > 7000) {                        // then 3 seconds to look
      this.next++;
      if (this.next < this.stops.length) this.leg(); else this.stop();
    }
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const extras = document.createElement('a-entity');
  extras.setAttribute('night-sky', '');
  extras.setAttribute('tour', '');
  document.querySelector('a-scene').appendChild(extras);
});

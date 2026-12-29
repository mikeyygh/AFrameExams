let isNight = false;

// Ocean: a flat grid whose points rise and fall to make waves
AFRAME.registerComponent('sea', {
  init: function () {
    const geometry = new THREE.PlaneGeometry(200, 60, 60, 20);
    const material = new THREE.MeshStandardMaterial({ color: '#1B87B5', flatShading: true, roughness: 0.5 });
    const water = new THREE.Mesh(geometry, material);
    water.rotation.x = -Math.PI / 2;   // lay it flat
    this.el.setObject3D('mesh', water);
    this.points = geometry.attributes.position;
  },
  tick: function (time) {
    const t = time * 0.0015;
    for (let i = 0; i < this.points.count; i++) {
      const x = this.points.getX(i), y = this.points.getY(i);
      this.points.setZ(i, Math.sin(x * 0.4 + t) * 0.15 + Math.cos(y * 0.5 + t * 1.3) * 0.12 + 0.3);
    }
    this.points.needsUpdate = true;
  }
});

// String lights, torches and table lanterns
AFRAME.registerComponent('evening-glow', {
  init: function () {
    const root = this.el.object3D;
    const add = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      root.add(mesh);
      return mesh;
    };

    // Shapes and materials are made once and reused, which loads faster
    const wood = new THREE.MeshStandardMaterial({ color: '#5C3317' });
    this.bulb = new THREE.MeshBasicMaterial({ color: '#B8A27A' });
    const flame = new THREE.MeshBasicMaterial({ color: '#FF8C1A' });
    const bulbShape = new THREE.SphereGeometry(0.08, 6, 5);
    const poleShape = new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6);
    const torchShape = new THREE.CylinderGeometry(0.05, 0.08, 1.4, 6);
    const flameShape = new THREE.ConeGeometry(0.13, 0.4, 6);

    // String lights on both sides of the path, sagging between poles
    [-2.1, 2.1].forEach(x => {
      for (let z = 16; z >= -8; z -= 6) add(poleShape, wood, x, 1.6, z);
      for (let z = 16; z > -8; z -= 0.6) {
        const along = ((16 - z) % 6) / 6;
        add(bulbShape, this.bulb, x, 3.15 - Math.sin(along * Math.PI) * 0.45, z);
      }
    });

    // Torches at the approach and around the pool
    this.flames = [[-2.4, 24], [2.4, 24], [-2.4, 20], [2.4, 20], [-7.5, -13.5], [7.5, -13.5], [-7.5, -22.5], [7.5, -22.5]]
      .map(([x, z]) => {
        add(torchShape, wood, x, 0.7, z);
        return add(flameShape, flame, x, 1.6, z);
      });

    // A lantern on each restaurant table
    [3.5, 8.5].forEach(z => {
      add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 8), wood, -9, 1.13, z);
      add(new THREE.SphereGeometry(0.13, 8, 6), this.bulb, -9, 1.28, z);
    });

    // One real light for the restaurant keeps the frame rate high
    this.lamp = new THREE.PointLight('#FFB347', 0, 14);
    this.lamp.position.set(-9, 2.5, 6);
    root.add(this.lamp);
  },
  tick: function (time) {
    this.flames.forEach((f, i) => f.scale.y = 1 + Math.sin(time * 0.012 + i * 2) * 0.25);
    this.bulb.color.set(isNight ? '#FFE08A' : '#B8A27A');
    this.lamp.intensity = isNight ? 12 : 0;
  }
});

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('night').addEventListener('click', () => isNight = !isNight);
});

AFRAME.registerComponent('chair', {
  init: function () {
    const chair = this.el;

    // Makes one box and attaches it to the chair
    function part(w, h, d, x, y, z, color) {
      const box = document.createElement('a-box');
      box.setAttribute('width', w);
      box.setAttribute('height', h);
      box.setAttribute('depth', d);
      box.setAttribute('position', { x: x, y: y, z: z });
      box.setAttribute('color', color);
      chair.appendChild(box);
    }

    const wood = '#8B5A2B';

    // Four legs
    part(0.07, 0.55, 0.07, -0.25, 0.275, -0.25, wood);
    part(0.07, 0.55, 0.07, -0.25, 0.275,  0.25, wood);
    part(0.07, 0.55, 0.07,  0.25, 0.275, -0.25, wood);
    part(0.07, 0.55, 0.07,  0.25, 0.275,  0.25, wood);

    // Seat and cushion
    part(0.6, 0.08, 0.6, 0, 0.59, 0, wood);
    part(0.5, 0.06, 0.5, -0.03, 0.66, 0, '#1E6F8C');

    // Back posts
    part(0.07, 0.7, 0.07, 0.26, 0.98, -0.26, wood);
    part(0.07, 0.7, 0.07, 0.26, 0.98,  0.26, wood);

    // Back slats
    part(0.05, 0.1, 0.52, 0.26, 1.05, 0, wood);
    part(0.05, 0.12, 0.52, 0.26, 1.26, 0, wood);
  }
});
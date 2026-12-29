AFRAME.registerComponent('sliding-door', {
  init: function () {
    this.closedZ = this.el.object3D.position.z;   // where the door starts
    this.doorway = new THREE.Vector3();
    this.visitor = new THREE.Vector3();
  },

  // tick runs on every frame
  tick: function (time, delta) {
    const camera = this.el.sceneEl.camera;
    if (!camera) return;

    const door = this.el.object3D;

    // Find the visitor and the doorway in world positions
    camera.getWorldPosition(this.visitor);
    this.doorway.set(door.position.x, door.position.y, this.closedZ);
    door.parent.localToWorld(this.doorway);

    // Open when the visitor is within 4 units
    const near = this.visitor.distanceTo(this.doorway) < 4;
    const target = near ? this.closedZ + 1.25 : this.closedZ;

    // Move a little each frame so it slides smoothly
    door.position.z += (target - door.position.z) * Math.min(delta * 0.005, 1);
  }
});
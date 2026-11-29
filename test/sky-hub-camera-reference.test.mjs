import test from 'node:test';
import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import {
  createOrbitCameraRig, ORBIT_CAMERA as orbit, orbitWheelScale, smoothOrbitZoom,
} from '../skills/world-links/references/sky-hub-orbit.mjs';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6,
  `expected ${expected}, got ${actual}`);
const vectorClose = (actual, expected) => actual.toArray().forEach((n, i) => close(n, expected[i]));

test('Sky Hub opening frame matches the reference at multiple avatar heights', () => {
  const camera = new PerspectiveCamera(orbit.fov);
  const rig = createOrbitCameraRig();
  close(camera.fov, 58);
  close(orbit.pitch, -0.12);
  const feet = new Vector3(14, 27, -9);
  for (const height of [1, 1.72, 2.4]) {
    rig(camera, feet, height, 0, orbit.pitch, orbit.zoom);
    vectorClose(camera.position.clone().sub(feet).divideScalar(height), [0, 1.711323687, 2.333100294]);
    vectorClose(camera.getWorldDirection(new Vector3()), [0, -0.391059132, -0.920365555]);
  }
  rig(camera, feet, 1, Math.PI / 2, orbit.pitch, orbit.zoom);
  vectorClose(camera.position.clone().sub(feet), [2.333100294, 1.711323687, 0]);
  vectorClose(camera.getWorldDirection(new Vector3()), [-0.920365555, -0.391059132, 0]);
});

test('camera clearance shortens travel without changing the look direction', () => {
  const camera = new PerspectiveCamera();
  const feet = new Vector3(10, 3, 15);
  const height = 2;
  const rig = createOrbitCameraRig();
  const pivot = feet.clone().add(new Vector3(0, 1.44, 0));
  rig(camera, feet, height, 0, orbit.pitch, orbit.zoom, (target, direction, distance) => {
    vectorClose(target, pivot.toArray());
    close(direction.length(), 1);
    assert.ok(distance > 0.8);
    return 0.8;
  });
  close(camera.position.distanceTo(pivot), 0.8);
  vectorClose(camera.getWorldDirection(new Vector3()), [0, -0.391059132, -0.920365555]);
});

test('wheel units agree and reference damping moves monotonically toward the bounded target', () => {
  const scale = (deltaY, deltaMode) => orbitWheelScale({ deltaY, deltaMode }, 160);
  close(scale(160, 0), scale(10, 1));
  close(scale(160, 0), scale(1, 2));
  assert.ok(scale(160, 0) > 1 && scale(-160, 0) < 1);
  assert.deepEqual([orbit.minZoom, orbit.maxZoom], [1.35, 5.8]);
  const next = smoothOrbitZoom(orbit.zoom, orbit.maxZoom, 1 / 60);
  assert.ok(next > orbit.zoom && next < orbit.maxZoom);
  close(smoothOrbitZoom(orbit.zoom, orbit.maxZoom, 3), smoothOrbitZoom(orbit.zoom, orbit.maxZoom, 0.05));
});

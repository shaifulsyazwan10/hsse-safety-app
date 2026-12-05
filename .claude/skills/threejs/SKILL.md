---
name: threejs
description: Build interactive 3D scenes in the browser with Three.js — models (GLTF/GLB), lights, cameras, orbit controls, animation, 3D charts, site/factory layout walkthroughs, product viewers and 3D motion for HyperFrames videos. Use when the user asks for anything 3D on a web page, a WebGL/Three.js scene, a 3D model viewer, or a 3D animation.
---

# Three.js — 3D in the browser

## Load it (no build step) — single HTML file

```html
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
} }
</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
</script>
```

With a bundler: `npm i three` and the same imports. Pin a version; check the latest on npm before starting a new project.

## Minimal scene template

```js
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));        // cap for phones
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2f4f7);
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 1000);
camera.position.set(6, 4, 8);

scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
const sun = new THREE.DirectionalLight(0xffffff, 2);
sun.position.set(5, 10, 5); sun.castShadow = true; scene.add(sun);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0xdddddd }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1),
  new THREE.MeshStandardMaterial({ color: 0xff8800 }));
box.position.y = 0.5; box.castShadow = true; scene.add(box);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  box.rotation.y += clock.getDelta();
  controls.update();
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
```

## Load a model

```js
new GLTFLoader().load('model.glb', (gltf) => {
  scene.add(gltf.scene);
  if (gltf.animations.length) {
    const mixer = new THREE.AnimationMixer(gltf.scene);
    mixer.clipAction(gltf.animations[0]).play();
    // in the loop: mixer.update(delta)
  }
});
```

Compress big models: `npx gltf-transform optimize in.glb out.glb --compress draco --texture-compress webp`.

## Click to select (raycasting)

```js
const ray = new THREE.Raycaster(), p = new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown', (e) => {
  p.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(p, camera);
  const hit = ray.intersectObjects(scene.children, true)[0];
  if (hit) console.log('picked', hit.object.name);
});
```

## Rules

- Phones first: cap pixel ratio at 2, keep draw calls low (merge/instanced meshes via `InstancedMesh`), avoid > 2 shadow-casting lights.
- Dispose what you remove: `geometry.dispose()`, `material.dispose()`, `texture.dispose()`.
- Use `MeshStandardMaterial` + an environment map (`RoomEnvironment` + `PMREMGenerator`) for realistic look.
- For **video output**, drive the scene from a time value instead of the clock (`render(t)`) so it is seekable — required by HyperFrames (see the `hyperframes` skill), then render to MP4.
- Verify by opening the page with Playwright and taking a screenshot; check the console for WebGL errors.

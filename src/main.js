import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createTestGround } from "./scene/createTestGround.js";

const statusEl = document.getElementById("status");
function setStatus(msg) {
  if (statusEl) statusEl.textContent = msg;
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x60a5fa); // ochiq osmon rangi

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.05,
  600
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Yorug'lik
scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.4));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(30, 50, 25);
scene.add(sun);

// 100x100m rangli xarita
scene.add(createTestGround(100));

// Mashina guruhi va pivotlar
const carRoot = new THREE.Group();
scene.add(carRoot);

const fppPivot = new THREE.Object3D();
fppPivot.position.set(-0.67, 1.35, -2.15);
carRoot.add(fppPivot);

const tppPivot = new THREE.Object3D();
tppPivot.position.set(0, 1.5, 0);
carRoot.add(tppPivot);

// Vaqtinchalik zaxira kub (bus.glb yuklanguncha yoki topilmasa)
const fallbackBus = new THREE.Mesh(
  new THREE.BoxGeometry(2.4, 2.2, 6.5),
  new THREE.MeshStandardMaterial({ color: 0xf59e0b })
);
fallbackBus.position.y = 1.1;
carRoot.add(fallbackBus);

// Qaysi yo'llardan bus.glb ni qidirish
const modelPaths = [
  "./bus.glb",
  "./assets/models/bus.glb",
  "./models/bus.glb",
  "./isuzu.glb",
];

const loader = new GLTFLoader();

function tryLoadModel(index = 0) {
  if (index >= modelPaths.length) {
    setStatus("bus.glb topilmadi — vaqtinchalik avtobus ko'rsatilmoqda");
    return;
  }

  const path = modelPaths[index];
  loader.load(
    path,
    (gltf) => {
      carRoot.remove(fallbackBus);
      const model = gltf.scene;

      // Modelni yer ustiga (y = 0) va markazga tekislash
      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      model.position.x -= center.x;
      model.position.z -= center.z;
      model.position.y -= box.min.y;

      carRoot.add(model);
      setStatus(`Yuklandi: ${path} | V: FPP/TPP | Sichqoncha: 360°`);
    },
    undefined,
    () => tryLoadModel(index + 1)
  );
}

tryLoadModel();

// 360° Kamera holati
const state = {
  mode: "TPP", // "FPP" | "TPP"
  yaw: 0.6,
  pitch: 0.25,
  tppDistance: 12,
};

window.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "v") {
    state.mode = state.mode === "FPP" ? "TPP" : "FPP";
  }
});

let dragging = false;
let lastX = 0;
let lastY = 0;

renderer.domElement.addEventListener("pointerdown", (e) => {
  dragging = true;
  lastX = e.clientX;
  lastY = e.clientY;
});
window.addEventListener("pointerup", () => (dragging = false));
window.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX;
  const dy = e.clientY - lastY;
  lastX = e.clientX;
  lastY = e.clientY;
  state.yaw -= dx * 0.006;
  state.pitch = THREE.MathUtils.clamp(state.pitch - dy * 0.005, -1.2, 1.2);
});

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const tempVec = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  if (state.mode === "FPP") {
    fppPivot.getWorldPosition(tempVec);
    camera.position.copy(tempVec);
    camera.quaternion.setFromEuler(new THREE.Euler(state.pitch, state.yaw, 0, "YXZ"));
  } else {
    tppPivot.getWorldPosition(tempVec);
    const cp = Math.cos(state.pitch);
    camera.position.set(
      tempVec.x + state.tppDistance * cp * Math.sin(state.yaw),
      Math.max(0.8, tempVec.y + state.tppDistance * Math.sin(state.pitch)),
      tempVec.z + state.tppDistance * cp * Math.cos(state.yaw)
    );
    camera.lookAt(tempVec);
  }

  renderer.render(scene, camera);
}
animate();

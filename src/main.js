import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createTestGround } from "./scene/createTestGround.js";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1b2028);

const camera = new THREE.PerspectiveCamera(
  65,
  window.innerWidth / window.innerHeight,
  0.05,
  500
);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Yorug'lik
scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.2));
const dirLight = new THREE.DirectionalLight(0xffffff, 2.0);
dirLight.position.set(25, 40, 20);
scene.add(dirLight);

// 100x100m sinov xaritasi
scene.add(createTestGround(100, 100));

// Pivotlar
const carRoot = new THREE.Group();
scene.add(carRoot);

const fppPivot = new THREE.Object3D();
fppPivot.position.set(-0.67, 1.25, -2.15);
carRoot.add(fppPivot);

const tppPivot = new THREE.Object3D();
tppPivot.position.set(0.0, 1.35, 0.2);
carRoot.add(tppPivot);

// Modelni yuklash
const loader = new GLTFLoader();
loader.load("./isuzu.glb", (gltf) => {
  carRoot.add(gltf.scene);
});

// Kamera holati (360° yaw)
const state = {
  mode: "TPP", // "FPP" | "TPP"
  yaw: 0,
  pitch: 0.2,
  tppDistance: 8.0,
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
      Math.max(0.6, tempVec.y + state.tppDistance * Math.sin(state.pitch)),
      tempVec.z + state.tppDistance * cp * Math.cos(state.yaw)
    );
    camera.lookAt(tempVec);
  }

  renderer.render(scene, camera);
}
animate();

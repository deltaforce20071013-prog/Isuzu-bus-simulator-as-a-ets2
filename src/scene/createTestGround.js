import * as THREE from "three";

export function createTestGround(size = 100, divisions = 100) {
  const group = new THREE.Group();
  group.name = "test_ground_100x100";

  // 100x100m asosiy tekislik (1 birlik = 1 metr)
  const groundGeo = new THREE.PlaneGeometry(size, size);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x3b4048,
    roughness: 0.9,
    metalness: 0.05,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Har 1 metrda ingichka to'r (100x100 katak)
  const fineGrid = new THREE.GridHelper(size, divisions, 0x7a8594, 0x525a66);
  fineGrid.position.y = 0.01;
  group.add(fineGrid);

  // Har 10 metrda asosiy o'lchov to'ri
  const majorGrid = new THREE.GridHelper(size, size / 10, 0x22d3ee, 0x94a3b8);
  majorGrid.position.y = 0.02;
  group.add(majorGrid);

  // Markaz (0, 0) da mashina boshlang'ich nuqtasi belgisi
  const marker = new THREE.Mesh(
    new THREE.RingGeometry(0.8, 1.1, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  marker.rotation.x = -Math.PI / 2;
  marker.position.y = 0.03;
  group.add(marker);

  return group;
}

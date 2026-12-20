import * as THREE from "three";

export function createTestGround(size = 100) {
  const group = new THREE.Group();
  group.name = "test_ground_100x100";

  // 1. Yashil maysazor (100x100 m)
  const grass = new THREE.Mesh(
    new THREE.PlaneGeometry(size, size),
    new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.95 })
  );
  grass.rotation.x = -Math.PI / 2;
  grass.receiveShadow = true;
  group.add(grass);

  // 2. Asfalt sinov maydoni (80x80 m)
  const asphalt = new THREE.Mesh(
    new THREE.PlaneGeometry(size - 20, size - 20),
    new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.85 })
  );
  asphalt.rotation.x = -Math.PI / 2;
  asphalt.position.y = 0.02;
  asphalt.receiveShadow = true;
  group.add(asphalt);

  // 3. Oq chegara chizig'i
  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.PlaneGeometry(size - 20, size - 20)),
    new THREE.LineBasicMaterial({ color: 0xf8fafc })
  );
  border.rotation.x = -Math.PI / 2;
  border.position.y = 0.04;
  group.add(border);

  // 4. Har 10 metrda rangli to'r
  const majorGrid = new THREE.GridHelper(size, size / 10, 0x38bdf8, 0x94a3b8);
  majorGrid.position.y = 0.05;
  group.add(majorGrid);

  // 5. Markaziy sariq halqa (0, 0)
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.5, 32),
    new THREE.MeshBasicMaterial({ color: 0xfacc15, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.06;
  group.add(ring);

  // 6. Burchak ustunlari (masofani ko'rish uchun)
  const pillarGeo = new THREE.CylinderGeometry(0.3, 0.3, 3.0, 16);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
  const d = size / 2 - 12;
  for (const [x, z] of [
    [d, d],
    [-d, d],
    [d, -d],
    [-d, -d],
  ]) {
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(x, 1.5, z);
    group.add(pillar);
  }

  return group;
}

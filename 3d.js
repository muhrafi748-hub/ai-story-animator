import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function buatAnimasi3D(container) {
  if (!container) throw new Error("Wadah animasi tidak ditemukan.");

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bc9e8);

  const camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(4, 3, 7);
  camera.lookAt(0, 1, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x64748b, 2));

  const light = new THREE.DirectionalLight(0xffffff, 3);
  light.position.set(4, 7, 5);
  light.castShadow = true;
  scene.add(light);

  const material = color => new THREE.MeshStandardMaterial({ color });

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    material(0x82a879)
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const character = new THREE.Group();
  scene.add(character);

  function bola(radius, color, x, y, z) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 24),
      material(color)
    );
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    character.add(mesh);
    return mesh;
  }

  // Kepala dan badan
  bola(0.48, 0xffc58e, 0, 1.85, 0);
  bola(0.65, 0x3185c5, 0, 0.85, 0);

  // Mata
  bola(0.055, 0x202020, -0.17, 1.92, 0.42);
  bola(0.055, 0x202020, 0.17, 1.92, 0.42);

  // Rambut
  bola(0.49, 0x35251d, 0, 2.13, -0.05);

  // Tangan dan kaki
  const tanganKiri = bola(0.18, 0xffc58e, -0.72, 0.95, 0);
  const tanganKanan = bola(0.18, 0xffc58e, 0.72, 0.95, 0);
  const kakiKiri = bola(0.22, 0x26354b, -0.27, 0.25, 0);
  const kakiKanan = bola(0.22, 0x26354b, 0.27, 0.25, 0);

  let waktu = 0;
  let aktif = true;

  function animasi() {
    if (!aktif) return;
    requestAnimationFrame(animasi);
    waktu += 0.035;

    character.position.y = Math.abs(Math.sin(waktu)) * 0.08;
    character.rotation.y = Math.sin(waktu * 0.4) * 0.25;

    tanganKiri.rotation.z = Math.sin(waktu) * 0.5;
    tanganKanan.rotation.z = -Math.sin(waktu) * 0.5;
    kakiKiri.position.y = 0.25 + Math.max(0, Math.sin(waktu)) * 0.08;
    kakiKanan.position.y = 0.25 + Math.max(0, -Math.sin(waktu)) * 0.08;

    renderer.render(scene, camera);
  }

  animasi();

  return {
    stop() {
      aktif = false;
      renderer.dispose();
      container.removeChild(renderer.domElement);
    }
  };
}


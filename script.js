import * as THREE from "three";

const canvas = document.querySelector("#devops-scene");
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
camera.position.set(0, 1.2, 8.2);

const root = new THREE.Group();
scene.add(root);

const colors = {
  cyan: 0x20d6c7,
  blue: 0x3777ff,
  amber: 0xffbd59,
  green: 0x58df8b,
  rose: 0xff6f91,
  white: 0xf7fbfc,
};

const glowMaterial = (color, opacity = 0.75) =>
  new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.55,
    roughness: 0.34,
    metalness: 0.2,
    transparent: true,
    opacity,
  });

const lineMaterial = new THREE.LineBasicMaterial({
  color: colors.cyan,
  transparent: true,
  opacity: 0.42,
});

scene.add(new THREE.AmbientLight(0xffffff, 0.62));
const keyLight = new THREE.PointLight(colors.cyan, 35, 18);
keyLight.position.set(-3, 5, 6);
scene.add(keyLight);
const rimLight = new THREE.PointLight(colors.amber, 24, 18);
rimLight.position.set(4, -2, 5);
scene.add(rimLight);

const nodes = [];
const nodeGeometry = new THREE.SphereGeometry(0.18, 32, 32);
const nodePositions = [
  [-3.8, 1.6, -1.2],
  [-2.1, -0.7, 0.4],
  [-0.4, 1.3, -0.6],
  [1.5, -0.2, 0.8],
  [3.1, 1.1, -0.9],
  [4.2, -1.1, 0.2],
];

nodePositions.forEach((position, index) => {
  const color = [colors.cyan, colors.blue, colors.amber, colors.green, colors.rose, colors.cyan][index];
  const node = new THREE.Mesh(nodeGeometry, glowMaterial(color));
  node.position.set(...position);
  node.userData.floatOffset = index * 0.65;
  root.add(node);
  nodes.push(node);
});

for (let index = 0; index < nodes.length - 1; index += 1) {
  const points = [nodes[index].position, nodes[index + 1].position];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geometry, lineMaterial);
  root.add(line);
}

const boxGroup = new THREE.Group();
const boxGeometry = new THREE.BoxGeometry(0.72, 0.72, 0.72);
const edgeGeometry = new THREE.EdgesGeometry(boxGeometry);
for (let i = 0; i < 9; i += 1) {
  const box = new THREE.Mesh(
    boxGeometry,
    new THREE.MeshStandardMaterial({
      color: i % 2 ? colors.blue : colors.cyan,
      emissive: i % 2 ? colors.blue : colors.cyan,
      emissiveIntensity: 0.15,
      roughness: 0.42,
      metalness: 0.38,
      transparent: true,
      opacity: 0.72,
    }),
  );
  const edge = new THREE.LineSegments(
    edgeGeometry,
    new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18 }),
  );
  const wrapper = new THREE.Group();
  wrapper.add(box, edge);
  wrapper.position.set((i % 3 - 1) * 0.86, Math.floor(i / 3) * 0.86 - 0.86, -1.8);
  wrapper.userData.spin = 0.004 + i * 0.0007;
  boxGroup.add(wrapper);
}
boxGroup.position.set(2.1, -0.65, 0);
boxGroup.rotation.set(-0.22, -0.5, 0.12);
root.add(boxGroup);

const torus = new THREE.Mesh(
  new THREE.TorusGeometry(2.45, 0.01, 12, 180),
  new THREE.MeshBasicMaterial({ color: colors.blue, transparent: true, opacity: 0.34 }),
);
torus.rotation.x = Math.PI / 2.6;
torus.position.set(-1.2, 0.25, -1.4);
root.add(torus);

const particleGeometry = new THREE.BufferGeometry();
const particleCount = 180;
const particlePositions = new Float32Array(particleCount * 3);
for (let index = 0; index < particleCount; index += 1) {
  particlePositions[index * 3] = (Math.random() - 0.5) * 11;
  particlePositions[index * 3 + 1] = (Math.random() - 0.5) * 6;
  particlePositions[index * 3 + 2] = (Math.random() - 0.5) * 5;
}
particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
const particles = new THREE.Points(
  particleGeometry,
  new THREE.PointsMaterial({
    color: colors.white,
    size: 0.025,
    transparent: true,
    opacity: 0.52,
  }),
);
root.add(particles);

function resize() {
  const { innerWidth, innerHeight } = window;
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();

  const isMobile = innerWidth < 760;
  root.position.x = isMobile ? 0.35 : 1.1;
  root.position.y = isMobile ? -1.05 : -0.1;
  root.scale.setScalar(isMobile ? 0.66 : 1);
}

function animate(time = 0) {
  const elapsed = time * 0.001;
  root.rotation.y = Math.sin(elapsed * 0.18) * 0.08;
  torus.rotation.z = elapsed * 0.18;
  particles.rotation.y = elapsed * 0.035;

  nodes.forEach((node) => {
    node.position.y += Math.sin(elapsed * 1.5 + node.userData.floatOffset) * 0.0018;
    const pulse = 1 + Math.sin(elapsed * 2.4 + node.userData.floatOffset) * 0.08;
    node.scale.setScalar(pulse);
  });

  boxGroup.children.forEach((wrapper) => {
    wrapper.rotation.x += wrapper.userData.spin;
    wrapper.rotation.y += wrapper.userData.spin * 1.4;
  });

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", resize);
resize();
animate();

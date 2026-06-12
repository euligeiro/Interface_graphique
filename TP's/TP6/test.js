"use strict";
/*global THREE, window, document, $*/

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let camera, renderer, cameraControls;
let clock = new THREE.Clock();

let canvasWidth = 846, canvasHeight = 494;

let spheres = [];
let velocities = [];

let cubeCamera;
let mirrorRenderTarget;
let mirror; // 🔥 agora global

window.scene = new THREE.Scene();

function init() {

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(canvasWidth, canvasHeight);
  renderer.setClearColor(0x000000, 1.0);
  renderer.shadowMap.enabled = true;
  renderer.physicallyCorrectLights = true;

  camera = new THREE.PerspectiveCamera(
    45,
    canvasWidth / canvasHeight,
    1,
    1000
  );

  camera.position.set(40, 40, 40);

  cameraControls = new OrbitControls(camera, renderer.domElement);
  cameraControls.target.set(0, 0, 0);
}

function fillScene() {

  window.scene.fog = new THREE.Fog(0x000000, 50, 200);

  window.scene.add(new THREE.AmbientLight(0xffffff, 0.4));

  // ===============================
  // CHÃO
  // ===============================

  let ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshPhongMaterial({ color: 0x444444 })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -20;
  ground.receiveShadow = true;

  window.scene.add(ground);

  // ===============================
  // ESFERAS EM MOVIMENTO
  // ===============================

  for (let i = 0; i < 20; i++) {

    let radius = 1 + Math.random() * 2;

    let sphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 16),
      new THREE.MeshPhongMaterial({ color: 0xdddddd })
    );

    sphere.position.set(
      (Math.random() * 16) - 8,
      (Math.random() * 16) - 8,
      (Math.random() * 16) - 8
    );

    sphere.castShadow = true;
    sphere.receiveShadow = true;

    window.scene.add(sphere);
    spheres.push(sphere);

    velocities.push(new THREE.Vector3(
      (Math.random() * 2 - 1) * 3,
      (Math.random() * 2 - 1) * 3,
      (Math.random() * 2 - 1) * 3
    ));
  }

  // ===============================
  // MOLDURA VERMELHA
  // ===============================

  let frameGeom = new THREE.BoxGeometry(45, 45, 8);
  let frameMat  = new THREE.MeshPhongMaterial({ color: 0xff0000 });

  let frame = new THREE.Mesh(frameGeom, frameMat);
  frame.position.set(0, 0, -25);

  window.scene.add(frame);

  // ===============================
  // ESFERA ESPELHO
  // ===============================

  mirrorRenderTarget = new THREE.WebGLCubeRenderTarget(1024);

  cubeCamera = new THREE.CubeCamera(1, 1000, mirrorRenderTarget);

  let mirrorMat = new THREE.MeshStandardMaterial({
    envMap: mirrorRenderTarget.texture,
    metalness: 1,
    roughness: 0
  });

  mirror = new THREE.Mesh(
    new THREE.SphereGeometry(10, 64, 32),
    mirrorMat
  );

  mirror.position.set(0, 0, -22.6);

  mirror.add(cubeCamera);
  window.scene.add(mirror);

  // ===============================
  // LUZ DIRECIONAL
  // ===============================

  let light = new THREE.DirectionalLight(0xffffff, 1);
  light.position.set(50, 50, 50);
  light.castShadow = true;
  light.shadow.mapSize.width = 1024;
  light.shadow.mapSize.height = 1024;

  window.scene.add(light);
}

function render() {

  let delta = clock.getDelta();
  cameraControls.update(delta);

  // Movimento das esferas
  for (let i = 0; i < spheres.length; i++) {

    let s = spheres[i];
    let v = velocities[i];

    s.position.addScaledVector(v, delta);

    ['x', 'y', 'z'].forEach(axis => {

      if (s.position[axis] > 10) {
        s.position[axis] = 10;
        v[axis] *= -0.9;
      }

      if (s.position[axis] < -10) {
        s.position[axis] = -10;
        v[axis] *= -0.9;
      }
    });
  }

  // 🔥 IMPORTANTE:
  // Esconde a esfera antes de gerar o cubemap
  mirror.visible = false;
  cubeCamera.update(renderer, window.scene);
  mirror.visible = true;

  renderer.render(window.scene, camera);
}

function addToDOM() {

  let container = document.getElementById('webGL');

  let canvas = container.getElementsByTagName('canvas');
  if (canvas.length > 0) {
    container.removeChild(canvas[0]);
  }

  container.appendChild(renderer.domElement);
}

function animate() {
  window.requestAnimationFrame(animate);
  render();
}

try {
  init();
  fillScene();
  addToDOM();
  animate();
} catch (e) {
  let errorReport = "Error: " + e;
  $('#webGL').append(errorReport);
}

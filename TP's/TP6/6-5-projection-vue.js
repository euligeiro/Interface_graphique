"use strict";
/*global THREE, window, document, $*/

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// import { Coordinates } from './lib/Coordinates.js'; 

let camera, renderer, cameraControls;
let clock = new THREE.Clock();

let canvasWidth = 846, canvasHeight = 494;

let spheres = [];
let velocities = [];
let cubeCamera;          
let mirrorRenderTarget;  

window.scene = new THREE.Scene();

function init() {
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(canvasWidth, canvasHeight);
  renderer.setClearColor(0x000000, 1.0);
  renderer.shadowMap.enabled = true;

  camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 1, 1000);
  camera.position.set(40, 40, 40);

  cameraControls = new OrbitControls(camera, renderer.domElement);
  cameraControls.target.set(0, 0, 0);
}

function fillScene() {

  window.scene.fog = new THREE.Fog(0x000000, 50, 200);
  window.scene.add(new THREE.AmbientLight(0xFFFFFF));


  let ground = new THREE.Mesh(
    new THREE.PlaneGeometry(200, 200),
    new THREE.MeshPhongMaterial({ color: 0x444444 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -20;
  ground.receiveShadow = true;
  window.scene.add(ground);

  for (let i = 0; i < 20; i++) {
    let radius = 1 + Math.random() * 2;

    let sphere = new THREE.Mesh(
      new THREE.SphereGeometry(radius, 32, 16),
      new THREE.MeshPhongMaterial({ color: 0xDDDDDD })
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


  let frameGeom = new THREE.BoxGeometry(45, 45, 5);
  let frameMat  = new THREE.MeshPhongMaterial({ color: 0xFF0000 });
  let frame     = new THREE.Mesh(frameGeom, frameMat);
  frame.position.set(0, 0, -25);
  window.scene.add(frame);

  
  mirrorRenderTarget = new THREE.WebGLCubeRenderTarget(1024);
  cubeCamera = new THREE.CubeCamera(1, 1000, mirrorRenderTarget);

  let mirrorMat = new THREE.MeshPhongMaterial({
    color: 0x000000,                     
    envMap: mirrorRenderTarget.texture,  
    combine: THREE.MixOperation,
    reflectivity: 3.0,
    shininess: 100
  });

  let mirrorGeom = new THREE.SphereGeometry(10, 16, 8);
  let mirror     = new THREE.Mesh(mirrorGeom, mirrorMat);
  mirror.position.set(0, 0, -22.5);      


  mirror.add(cubeCamera);
  window.scene.add(mirror);

  let light1 = new THREE.DirectionalLight(0xFFFFFF, 0.8);
  light1.position.set(50, 50, 50);
  light1.castShadow = true;
  light1.shadow.mapSize.width = light1.shadow.mapSize.height = 1024;
  window.scene.add(light1);
}

function render() {
  let delta = clock.getDelta();
  cameraControls.update(delta);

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

  
  cubeCamera.visible = false;              
  cubeCamera.update(renderer, window.scene);
  cubeCamera.visible = true;

  renderer.render(window.scene, camera);
}

function addToDOM() {
  let container = document.getElementById('webGL');
  let canvas = container.getElementsByTagName('canvas');
  if (canvas.length > 0) container.removeChild(canvas[0]);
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

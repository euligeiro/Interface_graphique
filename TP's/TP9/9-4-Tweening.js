"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import TWEEN from 'https://cdnjs.cloudflare.com/ajax/libs/tween.js/18.6.4/tween.esm.js';


var camera, renderer;
var cameraControls;
var clock = new THREE.Clock();

window.scene = new THREE.Scene();

var spheres = [];

function fillScene() {
    window.scene.background = new THREE.Color(0xFFFFFF);


  var light1 = new THREE.DirectionalLight(0xFFFFFF, 0.9);
      //light1.position.set(50, 80, 50);
      window.scene.add(light1);
  
  
      for (var i = 0; i < 10; i++) {
          var radius = 2;
          var geom = new THREE.SphereGeometry(radius, 32, 16);
          var mat = new THREE.MeshPhongMaterial({
              shininess: 150,
              color: new THREE.Color(Math.random(), Math.random(), Math.random())
          });
  
  
          var s = new THREE.Mesh(geom, mat);
          s.position.set(
              (Math.random() * 20) - 10,
              (Math.random() * 20) - 10,
              (Math.random() * 20) - 10
          );
  
          window.scene.add(s);
          spheres.push(s);

        animateSphere(s);
    }
}

function animateSphere(sphere) {


    let target = {
        x: (Math.random() * 20) - 10,
        y: (Math.random() * 20) - 10,
        z: (Math.random() * 20) - 10,
        scale: Math.random() * 2 + 0.5
    };

    new TWEEN.Tween(sphere.position)
        .to({ x: target.x, y: target.y, z: target.z }, 2000 + Math.random() * 2000)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .onComplete(function () {
            animateSphere(sphere);
        })
        .start();

    new TWEEN.Tween(sphere.scale)
        .to({ x: target.scale, y: target.scale, z: target.scale }, 2000)
        .easing(TWEEN.Easing.Quadratic.InOut)
        .start();
}

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xFFFFFF, 1.0);

    camera = new THREE.PerspectiveCamera(40, canvasWidth / canvasHeight, 1, 500);
    camera.position.set(40, 40, 40);

    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, 0, 0);
}

function addToDOM() {
    var container = document.getElementById('webGL');
    var canvas = container.getElementsByTagName('canvas');
    if (canvas.length > 0) {
        container.removeChild(canvas[0]);
    }
    container.appendChild(renderer.domElement);
}

function animate() {
    window.requestAnimationFrame(animate);
    render();
}

function render() {
    var delta = clock.getDelta();
    cameraControls.update(delta);


    TWEEN.update();

    renderer.render(window.scene, camera);
}

try {
    init();
    fillScene();
    addToDOM();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}

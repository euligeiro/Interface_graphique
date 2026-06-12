"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {Coordinates} from './lib/Coordinates.js';

var camera, renderer;
var cameraControls;
var clock = new THREE.Clock();

window.scene = new THREE.Scene();

var spheres = [];
var velocities = [];

function fillScene() {
    window.scene.fog = new THREE.Fog(0x000000, 50, 200);

    // luz ambiente fraca
    window.scene.add(new THREE.AmbientLight(0x202020));

    // chão para receber sombras
    var groundGeom = new THREE.PlaneGeometry(200, 200);
    var groundMat = new THREE.MeshPhongMaterial({ color: 0x444444 });
    var ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -10;
    ground.receiveShadow = true;
    window.scene.add(ground);

    // 20 esferas em S, raio aleatório [1,4]
    for (var i = 0; i < 20; i++) {
        var radius = 1 + Math.random() * 3;
        var geom = new THREE.SphereGeometry(radius, 32, 16);
        var mat = new THREE.MeshPhongMaterial({ color: 0xFFFFFF });

        var s = new THREE.Mesh(geom, mat);
        s.position.set(
            (Math.random() * 20) - 10,
            (Math.random() * 20),          // acima do chão
            (Math.random() * 20) - 10
        );
        s.castShadow = true;
        s.receiveShadow = true;
        window.scene.add(s);
        spheres.push(s);

        velocities.push(new THREE.Vector3(
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3
        ));
    }


    var light1 = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light1.position.set(50, 80, 50);
    light1.castShadow = true;
    light1.shadow.mapSize.width = 1024;
    light1.shadow.mapSize.height = 1024;
    light1.shadow.camera.near = 10;
    light1.shadow.camera.far  = 200;
    window.scene.add(light1);


    var light2 = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light2.position.set(-50, 80, -50);
    light2.castShadow = true;
    light2.shadow.mapSize.width = 1024;
    light2.shadow.mapSize.height = 1024;
    light2.shadow.camera.near = 10;
    light2.shadow.camera.far  = 200;
    window.scene.add(light2);


}

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000, 1.0);

    // ativar sombras
    renderer.shadowMap.enabled = true;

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

    for (var i = 0; i < spheres.length; i++) {
        var s = spheres[i];
        var v = velocities[i];

        s.position.addScaledVector(v, delta);

        ['x', 'y', 'z'].forEach(function(axis) {
            if (s.position[axis] > 10) {
                s.position[axis] = 10;
                v[axis] *= -1;
            }
            if (s.position[axis] < -10) {
                s.position[axis] = -10;
                v[axis] *= -1;
            }
        });
    }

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

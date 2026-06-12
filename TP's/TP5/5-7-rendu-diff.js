"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {dat} from './lib/dat.gui.min.js';
import {Coordinates} from './lib/Coordinates.js';

var camera, renderer;
var cameraControls;
var clock = new THREE.Clock();

window.scene = new THREE.Scene();

var spheres = [];
var velocities = [];

function fillScene() {
    window.scene.fog = new THREE.Fog(0x000000, 50, 200);

    window.scene.add(new THREE.AmbientLight(0x202020));

    var sphereGeom = new THREE.SphereGeometry(2, 32, 16);
    var whiteMat = new THREE.MeshPhongMaterial({ color: 0xFFFFFF });

    for (var i = 0; i < 10; i++) {
        var mesh = new THREE.Mesh(sphereGeom, whiteMat);
        mesh.position.set(
            (Math.random() * 20) - 10,
            (Math.random() * 20) - 10,
            (Math.random() * 20) - 10
        );
        window.scene.add(mesh);
        spheres.push(mesh);

        velocities.push(new THREE.Vector3(
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3
        ));
    }

    var lightGeom = new THREE.SphereGeometry(0.5, 16, 8);

    for (var j = 0; j < 100; j++) {
        var color = new THREE.Color(Math.random(), Math.random(), Math.random());

        var point = new THREE.PointLight(color, 1.0, 5.0);
        point.position.set(
            (Math.random() * 20) - 10,
            (Math.random() * 20) - 10,
            (Math.random() * 20) - 10
        );
        window.scene.add(point);

        var markerMat = new THREE.MeshBasicMaterial({ color: color });
        var marker = new THREE.Mesh(lightGeom, markerMat);
        marker.position.copy(point.position);
        window.scene.add(marker);
    }

}

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000, 1.0);

    camera = new THREE.PerspectiveCamera(40, canvasWidth / canvasHeight, 1, 1000);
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

    // atualizar posição das esferas e fazer “quicar” em S = [-10,10]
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

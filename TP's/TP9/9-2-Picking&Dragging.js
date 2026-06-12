"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Coordinates } from './lib/Coordinates.js';
import { DragControls } from 'three/addons/controls/DragControls.js';



var camera, renderer;
var cameraControls;
var clock = new THREE.Clock();

window.scene = new THREE.Scene();

var spheres = [];
var velocities = [];
var raycaster = new THREE.Raycaster();
var mouse = new THREE.Vector2();
var dragControls;



function fillScene() {
    window.scene.fog = new THREE.Fog(0x000000, 50, 200);


    //window.scene.add(new THREE.AmbientLight(0x202020));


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

        velocities.push(new THREE.Vector3(
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3,
            (Math.random() * 2 - 1) * 3
        ));
    }
    dragControls = new DragControls(spheres, camera, renderer.domElement);
    dragControls = new DragControls(spheres, camera, renderer.domElement);

    dragControls.addEventListener('dragstart', function () {
        cameraControls.enabled = false;
    });

    dragControls.addEventListener('dragend', function () {
        cameraControls.enabled = true;
    });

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

    for (var i = 0; i < spheres.length; i++) {
        var s = spheres[i];
        var v = velocities[i];

        s.position.addScaledVector(v, delta);

        ['x', 'y', 'z'].forEach(function (axis) {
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

function onMouseDown(event) {
    var rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    var intersects = raycaster.intersectObjects(spheres);

    if (intersects.length > 0) {
        var obj = intersects[0].object;
        obj.material.color.setRGB(Math.random(), Math.random(), Math.random());
        obj.scale.multiplyScalar(2);
    }
}



try {
    init();
    fillScene();
    addToDOM();
    window.addEventListener('mousedown', onMouseDown, false);
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}

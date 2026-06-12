"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

var camera, renderer;
window.scene = new THREE.Scene();
var cameraControls;
var clock = new THREE.Clock();

function fillScene() {

    var geometry = new THREE.BufferGeometry();
    var vertices = new Float32Array(
        [
            // Front face
            -1.0, -1.0, 1.0,
            1.0, -1.0, 1.0,
            1.0, 1.0, 1.0,
            -1.0, 1.0, 1.0,
            // Back face
            -1.0, -1.0, -1.0,
            -1.0, 1.0, -1.0,
            1.0, 1.0, -1.0,
            1.0, -1.0, -1.0,
            // Top face
            -1.0, 1.0, -1.0,
            -1.0, 1.0, 1.0,
            1.0, 1.0, 1.0,
            1.0, 1.0, -1.0,
            // Bottom face
            -1.0, -1.0, -1.0,
            1.0, -1.0, -1.0,
            1.0, -1.0, 1.0,
            -1.0, -1.0, 1.0,
            // Right face
            1.0, -1.0, -1.0,
            1.0, 1.0, -1.0,
            1.0, 1.0, 1.0,
            1.0, -1.0, 1.0,
            // Left face
            -1.0, -1.0, -1.0,
            -1.0, -1.0, 1.0,
            -1.0, 1.0, 1.0,
            -1.0, 1.0, -1.0,
        ]);

    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));

    // Convert the array of colors into a table for all the vertices.

    var colors = [];
    var magenta = new THREE.Color(0xff00ff);
    colors.push(magenta.r, magenta.g, magenta.b);
    colors.push(magenta.r, magenta.g, magenta.b);
    colors.push(magenta.r, magenta.g, magenta.b);
    colors.push(magenta.r, magenta.g, magenta.b);


    var cyan = new THREE.Color(0x00ffff);
    colors.push(cyan.r, cyan.g, cyan.b);
    colors.push(cyan.r, cyan.g, cyan.b);
    colors.push(cyan.r, cyan.g, cyan.b);
    colors.push(cyan.r, cyan.g, cyan.b);


    var yellow = new THREE.Color(0xffff00);
    colors.push(yellow.r, yellow.g, yellow.b);
    colors.push(yellow.r, yellow.g, yellow.b);
    colors.push(yellow.r, yellow.g, yellow.b);
    colors.push(yellow.r, yellow.g, yellow.b);

    var red = new THREE.Color(0xff2c2c);
    colors.push(red.r, red.g, red.b);
    colors.push(red.r, red.g, red.b);
    colors.push(red.r, red.g, red.b);
    colors.push(red.r, red.g, red.b);

    var blue = new THREE.Color(0x0000FF);
    colors.push(blue.r, blue.g, blue.b);
    colors.push(blue.r, blue.g, blue.b);
    colors.push(blue.r, blue.g, blue.b);
    colors.push(blue.r, blue.g, blue.b);

    var orange = new THREE.Color(0xffa500);
    colors.push(orange.r, orange.g, orange.b);
    colors.push(orange.r, orange.g, orange.b);
    colors.push(orange.r, orange.g, orange.b);
    colors.push(orange.r, orange.g, orange.b);

    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const indices = [
        0, 1, 2, 0, 2, 3,
        4, 5, 6, 4, 6, 7,
        8, 9, 10, 8, 10, 11,
        12, 13, 14, 12, 14, 15,
        16, 17, 18, 16, 18, 19,
        20, 21, 22, 20, 22, 23,
    ];
    geometry.setIndex(indices);

    var material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    var mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    mesh.name = "baseCube";


    for (let i = 0; i < 350; i++) {

        const x = Math.random() * 100 - 50;
        const y = Math.random() * 100 - 50;
        const z = Math.random() * 100 - 50;

        const d = Math.sqrt( x * x + y * y + z * z);

        if (d < 50) {

            const opacity = 1 - (d / 50);

            const cube = scene.getObjectByName("baseCube").clone();

            cube.position.set(x, y, z);
            cube.material = cube.material.clone();
            cube.material.transparent = true;
            cube.material.opacity = opacity;

            scene.add(cube);
        }
    }

}

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xFFFFFF, 1.0);

    camera = new THREE.PerspectiveCamera(45, canvasRatio, 1, 4000);
    camera.position.set(80, 60, 80);
    camera.lookAt(0, 0, 0);

    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, 0, 0);

    fillScene();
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
    renderer.render(scene, camera);
}

try {
    init();
    addToDOM();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#container').append(errorReport + e);
}

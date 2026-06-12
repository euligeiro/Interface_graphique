"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';

var camera, renderer;
var windowScale;

window.scene = new THREE.Scene();
import { Coordinates } from './lib/Coordinates.js';
var cameraControls, effectController;
var clock = new THREE.Clock();
var gridX = false;
var gridY = false;
var gridZ = false;
var axes = false;
var ground = true;


function fillScene() {
    window.scene.fog = new THREE.Fog(0x808080, 2000, 4000);

    // LIGHTS
    var ambientLight = new THREE.AmbientLight(0x222222);

    var light = new THREE.DirectionalLight(0xFFFFFF, 1.0);
    light.position.set(200, 400, 500);

    var light2 = new THREE.DirectionalLight(0xFFFFFF, 1.0);
    light2.position.set(-500, 250, -200);

    window.scene.add(ambientLight);
    window.scene.add(light);
    window.scene.add(light2);

    var faceMaterial = new THREE.MeshLambertMaterial({ color: 0xFFECA9 });
    var markMaterial = new THREE.MeshLambertMaterial({ color: 0x89581F });
    var mark12Material = new THREE.MeshLambertMaterial({ color: 0xE6880E });
    var handMaterial = new THREE.MeshLambertMaterial({ color: 0x226894 });
    var sphereMaterial = new THREE.MeshLambertMaterial({ color: 0xEE82EE });

    // clock
    var clock = new THREE.Mesh(
        new THREE.CylinderGeometry(75, 75, 10, 32), faceMaterial);
    clock.position.y = 5;
    window.scene.add(clock);

    // marks
    var cube = new THREE.Mesh(
        new THREE.BoxGeometry(20, 4, 15), mark12Material);
    cube.position.x = 60;
    cube.position.y = 9;
    window.scene.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(10, 4, 10), markMaterial);
    cube.position.x = -60;
    cube.position.y = 9;
    window.scene.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(10, 4, 10), markMaterial);
    cube.position.z = 60;
    cube.position.y = 9;
    window.scene.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(10, 4, 10), markMaterial);
    cube.position.z = -60;
    cube.position.y = 9;
    window.scene.add(cube);

    // CODE FOR THE CLOCK HAND
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(60, 4, 4), handMaterial);
    cube.position.y = 14;

    // YOUR CODE HERE
    cube.rotation.y = -Math.PI / 3;
    cube.geometry.translate(30, 0, 0); // déplacer la géométrie pour que la rotation se fasse autour du point de fixation
    window.scene.add(cube);
    // END OF YOUR CODE

    //la sphère
    var handSphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 32, 32), // sphère fine
        sphereMaterial
    );
    handSphere.scale.set(60 , 4 , 4); // étirer la sphère (x=longueur, y=hauteur, z=largeur)
    handSphere.position.y = 14; // hauteur au-dessus de l'horloge
    handSphere.position.x = 0; // position x le long de l'horloge
    handSphere.position.z = 0; // position z le long de l'horloge

    //rotation
    handSphere.rotation.y = Math.PI / 6;
    handSphere.geometry.translate(0.2, 0, 0); // déplacer la géométrie pour que la rotation se fasse autour du point de fixation

    
    window.scene.add(handSphere);
}

function drawHelpers() {
    if (ground) {
        Coordinates.drawGround({ size: 10000 });
    }
    if (gridX) {
        Coordinates.drawGrid({ size: 10000, scale: 0.01 });
    }
    if (gridY) {
        Coordinates.drawGrid({ size: 10000, scale: 0.01, orientation: "y" });
    }
    if (gridZ) {
        Coordinates.drawGrid({ size: 10000, scale: 0.01, orientation: "z" });
    }
    if (axes) {
        Coordinates.drawAllAxes({ axisLength: 200, axisRadius: 1, axisTess: 50 });
    }
}


function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.gammaInput = true;
    renderer.gammaOutput = true;
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xAAAAAA, 1.0);

    // CAMERA
    camera = new THREE.PerspectiveCamera(30, canvasRatio, 1, 10000);
    camera.position.set(-370, 420, 190);
    // CONTROLS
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

    if (effectController.newGridX !== gridX || effectController.newGridY !== gridY || effectController.newGridZ !== gridZ || effectController.newGround !== ground || effectController.newAxes !== axes) {
        gridX = effectController.newGridX;
        gridY = effectController.newGridY;
        gridZ = effectController.newGridZ;
        ground = effectController.newGround;
        axes = effectController.newAxes;

        fillScene();
        drawHelpers();
    }
    renderer.render(window.scene, camera);
}

function setupGui() {

    effectController = {

        newGridX: gridX,
        newGridY: gridY,
        newGridZ: gridZ,
        newGround: ground,
        newAxes: axes
    };

    var gui = new dat.GUI();
    gui.add(effectController, "newGridX").name("Show XZ grid");
    gui.add(effectController, "newGridY").name("Show YZ grid");
    gui.add(effectController, "newGridZ").name("Show XY grid");
    gui.add(effectController, "newGround").name("Show ground");
    gui.add(effectController, "newAxes").name("Show axes");
}


try {
    init();
    setupGui();
    drawHelpers();
    addToDOM();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#container').append(errorReport + e);
}


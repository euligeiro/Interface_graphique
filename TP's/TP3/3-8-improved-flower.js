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

    // FLOWER
    var petalMaterial = new THREE.MeshLambertMaterial({ color: 0xCC5920 });
    var flowerHeight = 200;
    var petalLength = 120;
    var cylGeom = new THREE.CylinderGeometry(15, 0, petalLength, 32);
    var flower = new THREE.Object3D();

    /////////
    // YOUR CODE HERE
    // add code here to make 24 petals, radiating around the sphere
    // Just rotates and positions on the cylinder and petals are needed.

    for (var i = 0; i < 24; i++) {

        var petal = new THREE.Object3D();
        var cylinder = new THREE.Mesh(cylGeom, petalMaterial);
        cylinder.position.y = 1;
        cylinder.rotation.x = 0.5 * Math.PI;
        //cylinder.scale.set(0.5, 0.50, 0.5);
        cylinder.scale.z = 0.25;
        petal.add(cylinder);
        cylinder.rotation.x = THREE.MathUtils.degToRad(60);

        petal.rotation.y = i * 2 * Math.PI / 24;
        petal.position.z = 45 * Math.cos(i * 2 * Math.PI / 24);
        petal.position.x = 45 * Math.sin(i * 2 * Math.PI / 24);
        petal.position.y = flowerHeight;


        flower.add(petal);
    } 


  




    // Rest of the flower
    var stamenMaterial = new THREE.MeshLambertMaterial({ color: 0x333310 });
    var stamen = new THREE.Mesh(
        new THREE.SphereGeometry(20, 32, 16), stamenMaterial);
    stamen.position.y = flowerHeight;	// move to flower center
    flower.add(stamen);

    var stemMaterial = new THREE.MeshLambertMaterial({ color: 0x339424 });
    var stem = new THREE.Mesh(
        new THREE.CylinderGeometry(10, 10, flowerHeight, 32), stemMaterial);
    stem.position.y = flowerHeight / 2;	// move from ground to stamen
    flower.add(stem);

    window.scene.add(flower);

}


function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: false });
    renderer.gammaInput = true;
    renderer.gammaOutput = true;
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xAAAAAA, 1.0);

    // CAMERA
    camera = new THREE.PerspectiveCamera(38, canvasRatio, 1, 10000);
    // CONTROLS
    cameraControls = new OrbitControls(camera, renderer.domElement);
    camera.position.set(-200, 400, 20);
    cameraControls.target.set(0, 150, 0);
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
    var h = gui.addFolder("Grid display");
    h.add(effectController, "newGridX").name("Show XZ grid");
    h.add(effectController, "newGridY").name("Show YZ grid");
    h.add(effectController, "newGridZ").name("Show XY grid");
    h.add(effectController, "newGround").name("Show ground");
    h.add(effectController, "newAxes").name("Show axes");

}


// this is the main action sequence
try {
    init();
    fillScene();
    drawHelpers();
    addToDOM();
    setupGui();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#container').append(errorReport + e);
}

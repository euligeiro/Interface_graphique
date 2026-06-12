"use strict";
////////////////////////////////////////////////////////////////////////////////
// Drinking Bird Model exercise
// Your task is to complete the model for the drinking bird
// Please work from the formal blueprint dimensions and positions shown at
// https://www.udacity.com/wiki/cs291/notes
//
// The following materials should be used:
// Hat and spine: cylinderMaterial (blue)
// Head and bottom body: sphereMaterial (red)
// Rest of body: cubeMaterial (orange)
//
// So that the exercise passes, and the spheres and cylinders look good,
// all SphereGeometry calls should be of the form:
//     SphereGeometry( radius, 32, 16 );
// and CylinderGeometry calls should be of the form:
//     CylinderGeometry( radiusTop, radiusBottom, height, 32 );
////////////////////////////////////////////////////////////////////////////////
/*global THREE, Coordinates, $, document, window, dat*/

import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {dat} from './lib/dat.gui.min.js';

var camera, renderer;
var windowScale;

window.scene = new THREE.Scene();
import {Coordinates} from './lib/Coordinates.js';

var cameraControls, effectController;
var clock = new THREE.Clock();
var gridX = false;
var gridY = false;
var gridZ = false;
var axes = false;
var ground = true;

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
    camera = new THREE.PerspectiveCamera(45, canvasRatio, 1, 40000);
    // CONTROLS
    cameraControls = new OrbitControls(camera, renderer.domElement);

    camera.position.set(-480, 659, -619);
    cameraControls.target.set(4, 301, 92);

    fillScene();
}

// Supporting frame for the bird - base + legs + feet
function createSupport() {
    var cubeMaterial = new THREE.MeshLambertMaterial({ color: 0xF07020 });
    
    // base
    var cube;
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 4, 2 * 77), cubeMaterial);
    cube.position.x = -45;    // (20+32) - half of width (20+64+110)/2
    cube.position.y = 4 / 2;  // half of height
    cube.position.z = 0;      // centered at origin
    window.scene.add(cube);

    // left foot
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 52, 6), cubeMaterial);
    cube.position.x = -45;
    cube.position.y = 52 / 2;
    cube.position.z = 77 + 6 / 2;
    window.scene.add(cube);

    // left leg
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(64, 334 + 52, 6), cubeMaterial);
    cube.position.x = 0;
    cube.position.y = (334 + 52) / 2;
    cube.position.z = 77 + 6 / 2;
    window.scene.add(cube);

    // right foot
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 52, 6), cubeMaterial);
    cube.position.x = -45;
    cube.position.y = 52 / 2;
    cube.position.z = -(77 + 6 / 2);  // Simétrico ao pé esquerdo
    window.scene.add(cube);

    // right leg
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(64, 334 + 52, 6), cubeMaterial);
    cube.position.x = 0;
    cube.position.y = (334 + 52) / 2;
    cube.position.z = -(77 + 6 / 2);  // Simétrico à perna esquerda
    window.scene.add(cube);
}

// Body of the bird - body and the connector of body and head
function createBody() {
    var sphereMaterial = new THREE.MeshLambertMaterial({ color: 0xA00000 });
    var cylinderMaterial = new THREE.MeshLambertMaterial({ color: 0x0000D0 });
    
    // bottom body (sphere)
    var sphere = new THREE.Mesh(
        new THREE.SphereGeometry(160/2, 32, 16), sphereMaterial);
    sphere.position.x = 0;
    sphere.position.y = 334 + 52 + 160/2;  // Acima das pernas
    sphere.position.z = 0;
    window.scene.add(sphere);
    
    // body connector (cylinder)
    var cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(40/2, 40/2, 104, 32), cylinderMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 334 + 52 + 160 + 104/2;  // Acima da esfera
    cylinder.position.z = 0;
    window.scene.add(cylinder);
    
    // top body (sphere)
    var sphere2 = new THREE.Mesh(
        new THREE.SphereGeometry(142/2, 32, 16), sphereMaterial);
    sphere2.position.x = 0;
    sphere2.position.y = 334 + 52 + 160 + 104 + 142/2;  // Acima do cilindro
    sphere2.position.z = 0;
    window.scene.add(sphere2);
}

// Head of the bird - head + hat
function createHead() {
    var sphereMaterial = new THREE.MeshLambertMaterial({ color: 0xA00000 });
    var cylinderMaterial = new THREE.MeshLambertMaterial({ color: 0x0000D0 });
    
    // head (sphere)
    var head = new THREE.Mesh(
        new THREE.SphereGeometry(80/2, 32, 16), sphereMaterial);
    head.position.x = 0;
    head.position.y = 334 + 52 + 160 + 104 + 142 + 80/2;  // Acima do corpo superior
    head.position.z = 0;
    window.scene.add(head);
    
    // hat (cylinder)
    var hat = new THREE.Mesh(
        new THREE.CylinderGeometry(110/2, 110/2, 40, 32), cylinderMaterial);
    hat.position.x = 0;
    hat.position.y = 334 + 52 + 160 + 104 + 142 + 80 + 40/2;  // Acima da cabeça
    hat.position.z = 0;
    window.scene.add(hat);
}

function createDrinkingBird() {
    // MODELS
    // base + legs + feet
    createSupport();
    // body + body/head connector
    createBody();
    // head + hat
    createHead();
}

function fillScene() {
    // SCENE
    window.scene.fog = new THREE.Fog(0x808080, 3000, 6000);
    // LIGHTS
    var ambientLight = new THREE.AmbientLight(0x222222);
    var light = new THREE.DirectionalLight(0xFFFFFF, 1.0);
    light.position.set(200, 400, 500);

    var light2 = new THREE.DirectionalLight(0xFFFFFF, 1.0);
    light2.position.set(-400, 200, -300);

    window.scene.add(ambientLight);
    window.scene.add(light);
    window.scene.add(light2);

    if (ground) {
        Coordinates.drawGround({size:1000});
    }
    if (gridX) {
        Coordinates.drawGrid({size:1000, scale:0.01});
    }
    if (gridY) {
        Coordinates.drawGrid({size:1000, scale:0.01, orientation:"y"});
    }
    if (gridZ) {
        Coordinates.drawGrid({size:1000, scale:0.01, orientation:"z"});
    }
    if (axes) {
        Coordinates.drawAllAxes({axisLength:300, axisRadius:2, axisTess:50});
    }
    
    createDrinkingBird();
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
    if (effectController.newGridX !== gridX || effectController.newGridY !== gridY || 
        effectController.newGridZ !== gridZ || effectController.newGround !== ground || 
        effectController.newAxes !== axes) {
        gridX = effectController.newGridX;
        gridY = effectController.newGridY;
        gridZ = effectController.newGridZ;
        ground = effectController.newGround;
        axes = effectController.newAxes;

        fillScene();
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
    addToDOM();
    animate();
} catch(e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    var container = document.getElementById('container');
    if (container) {
        container.innerHTML = errorReport + e;
    }
}
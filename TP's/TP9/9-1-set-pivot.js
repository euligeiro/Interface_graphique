"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';
import Stats from 'three/addons/libs/stats.module.js';
var stats;

var camera, renderer;
var windowScale;

window.scene = new THREE.Scene();
import { Coordinates } from './lib/Coordinates.js';
var cameraControls, effectController;
var clock = new THREE.Clock();
var bCube = true;
var gridX = false;
var gridY = false;
var gridZ = false;
var axes = false;
var ground = true;


var cylinder, sphere, cube;

var bevelRadius = 1.9;	// TODO: 2.0 causes some geometry bug.

var headlight;

var bird;

var tiltDirection = 1;

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.gammaInput = true;
    renderer.gammaOutput = true;
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x0, 1.0);
    renderer.shadowMap.enabled = true;

    // CAMERA
    camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 1, 4000);
    camera.position.set(-657, 220, 1120);

    // CONTROLS
    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, 310, 0);

    // STATS
    stats = new Stats();
    stats.setMode(0);
    stats.domElement.style.position = 'absolute';
    stats.domElement.style.top = '0px';
    stats.domElement.style.zIndex = 100;
}

function fillScene() {
    window.scene.fog = new THREE.Fog(0x0, 2000, 4000);

    // LIGHTS
    window.scene.add(new THREE.AmbientLight(0x222222e2));

    headlight = new THREE.PointLight(0xFFFFFF, 1e6);
    window.scene.add(headlight);

    var light = new THREE.SpotLight(0xFFFFFF, 1.0e5);
    light.position.set(-600, 1200, 300);
    light.angle = 20 * Math.PI / 180;
    light.exponent = 1;
    light.target.position.set(0, 200, 0);
    light.castShadow = true;

    window.scene.add(light);

    var lightSphere = new THREE.Mesh(
        new THREE.SphereGeometry(10, 12, 6),
        new THREE.MeshBasicMaterial());
    lightSphere.position.copy(light.position);

    window.scene.add(lightSphere);

    //////////////////////////////
    // Glass
    var glass = createGlass(260);
    glass.position.set(-245, 125, 0);
    window.scene.add(glass);

    //////////////////////////////
    // Bird
    bird = new THREE.Object3D();
    createDrinkingBird(bird);

    window.scene.add(bird);
}

function createGlass(height) {
    var cupMaterial = new THREE.MeshPhongMaterial({ color: 0x0, specular: 0xFFFFFF, shininess: 100, opacity: 0.3, transparent: true });
    var waterMaterial = new THREE.MeshLambertMaterial({
        color: 0x1F8BAF
        //opacity: 0.7,
        //transparent: true
    });

    var glassGeometry = new THREE.CylinderGeometry(120, 100, height, 32);
    var glassMesh = new THREE.Mesh(glassGeometry, cupMaterial);
    var glassObject = new THREE.Object3D();
    glassObject.add(glassMesh);

    var glassWater = new THREE.Mesh(new THREE.CylinderGeometry(120, 100, height, 32), waterMaterial);
    glassWater.scale.set(0.9, 0.85, 0.9);
    glassWater.position.set(0, -10, 0);
    glassObject.add(glassWater);
    return glassObject;
}


// Supporting frame for the bird - base + legs + feet
function createSupport(bsupport) {
    var legMaterial = new THREE.MeshPhongMaterial({ shininess: 4 });
    legMaterial.color.setHex(0xAdA79b);
    legMaterial.specular.setRGB(0.5, 0.5, 0.5);

    var footMaterial = new THREE.MeshPhongMaterial({ color: 0x960f0b, shininess: 30 });
    footMaterial.specular.setRGB(0.5, 0.5, 0.5);

    // base
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 4, 2 * 77 + 12), footMaterial);
    cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
    cube.position.y = 4 / 2;	// half of height
    cube.position.z = 0;	// centered at origin
    bsupport.add(cube);

    // feet
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 52, 6), footMaterial);
    cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
    cube.position.y = 52 / 2;	// half of height
    cube.position.z = 77 + 6 / 2;	// offset 77 + half of depth 6/2
    bsupport.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(20 + 64 + 110, 52, 6), footMaterial);
    cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
    cube.position.y = 52 / 2;	// half of height
    cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
    bsupport.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(64, 104, 6), footMaterial);
    cube.position.x = 0;	// centered on origin along X
    cube.position.y = 104 / 2;
    cube.position.z = 77 + 6 / 2;	// negative offset 77 + half of depth 6/2
    bsupport.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(64, 104, 6), footMaterial);
    cube.position.x = 0;	// centered on origin along X
    cube.position.y = 104 / 2;
    cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
    bsupport.add(cube);

    // legs
    cube = new THREE.Mesh(
        new THREE.BoxGeometry(60, 282 + 4, 4), legMaterial);
    cube.position.x = 0;	// centered on origin along X
    cube.position.y = 104 + 282 / 2 - 2;
    cube.position.z = 77 + 6 / 2;	// negative offset 77 + half of depth 6/2
    bsupport.add(cube);

    cube = new THREE.Mesh(
        new THREE.BoxGeometry(60, 282 + 4, 4), legMaterial);
    cube.position.x = 0;	// centered on origin along X
    cube.position.y = 104 + 282 / 2 - 2;
    cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
    bsupport.add(cube);
}

// Body of the bird - body and the connector of body and head
function createBody(bbody) {
    var bodyMaterial = new THREE.MeshPhongMaterial({ shininess: 100 });
    bodyMaterial.color.setRGB(31 / 255, 86 / 255, 169 / 255);
    bodyMaterial.specular.setRGB(0.5, 0.5, 0.5);

    var glassMaterial = new THREE.MeshPhongMaterial({ color: 0x0, specular: 0xFFFFFF, shininess: 100, opacity: 0.3, transparent: true });

    var crossbarMaterial = new THREE.MeshPhongMaterial({ color: 0x808080, specular: 0xFFFFFF, shininess: 400 });

    // body
    sphere = new THREE.Mesh(
        new THREE.SphereGeometry(104 / 2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI), bodyMaterial);
    sphere.position.x = 0;
    sphere.position.y = 160;
    sphere.position.z = 0;
    bbody.add(sphere);

    // cap for top of hemisphere
    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(104 / 2, 104 / 2, 0, 32), bodyMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 160;
    cylinder.position.z = 0;
    bbody.add(cylinder);

    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(12 / 2, 12 / 2, 390 - 100, 32), bodyMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 160 + 390 / 2 - 100;
    cylinder.position.z = 0;
    bbody.add(cylinder);

    // glass stem
    sphere = new THREE.Mesh(
        new THREE.SphereGeometry(116 / 2, 32, 16), glassMaterial);
    sphere.position.x = 0;
    sphere.position.y = 160;
    sphere.position.z = 0;
    bbody.add(sphere);

    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(24 / 2, 24 / 2, 390, 32), glassMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 160 + 390 / 2;
    cylinder.position.z = 0;
    bbody.add(cylinder);

    // crossbar
    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(5, 5, 200, 32), crossbarMaterial);
    cylinder.position.set(0, 360, 0);
    cylinder.rotation.x = 90 * Math.PI / 180.0;
    bbody.add(cylinder);
}

// Head of the bird - head + hat
function createHead(bhead) {
    var headMaterial = new THREE.MeshLambertMaterial();
    headMaterial.color.r = 104 / 255;
    headMaterial.color.g = 1 / 255;
    headMaterial.color.b = 5 / 255;

    var hatMaterial = new THREE.MeshPhongMaterial({ shininess: 100 });
    hatMaterial.color.r = 24 / 255;
    hatMaterial.color.g = 38 / 255;
    hatMaterial.color.b = 77 / 255;
    hatMaterial.specular.setRGB(0.5, 0.5, 0.5);

    var eyeMaterial = new THREE.MeshPhongMaterial({ color: 0x000000, specular: 0x303030, shininess: 4 });

    // head
    sphere = new THREE.Mesh(
        new THREE.SphereGeometry(104 / 2, 32, 16), headMaterial);
    sphere.position.x = 0;
    sphere.position.y = 160 + 390;
    sphere.position.z = 0;
    bhead.add(sphere);

    // hat
    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(142 / 2, 142 / 2, 10, 32), hatMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 160 + 390 + 40 + 10 / 2;
    cylinder.position.z = 0;
    bhead.add(cylinder);

    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(80 / 2, 80 / 2, 70, 32), hatMaterial);
    cylinder.position.x = 0;
    cylinder.position.y = 160 + 390 + 40 + 10 + 70 / 2;
    cylinder.position.z = 0;
    bhead.add(cylinder);

    // nose
    cylinder = new THREE.Mesh(
        new THREE.CylinderGeometry(6, 14, 70, 32), headMaterial);
    cylinder.position.set(-70, 530, 0);
    cylinder.rotation.z = 90 * Math.PI / 180.0;
    bhead.add(cylinder);

    // eyes
    var sphGeom = new THREE.SphereGeometry(10, 32, 16);

    // left eye
    sphere = new THREE.Mesh(sphGeom, eyeMaterial);
    sphere.position.set(-48, 560, 0);
    var eye = new THREE.Object3D();
    eye.add(sphere);
    eye.rotation.y = 20 * Math.PI / 180.0;
    bhead.add(eye);

    // right eye
    sphere = new THREE.Mesh(sphGeom, eyeMaterial);
    sphere.position.set(-48, 560, 0);
    eye = new THREE.Object3D();
    eye.add(sphere);
    eye.rotation.y = -20 * Math.PI / 180.0;
    bhead.add(eye);
}

function createDrinkingBird(bbird) {
    var support = new THREE.Object3D();
    var body = new THREE.Object3D();
    var head = new THREE.Object3D();

    // MODELS
    createSupport(support);
    createBody(body);
    createHead(head);

    // make moving piece
    var bodyhead = new THREE.Object3D();
    bodyhead.add(body);
    bodyhead.add(head);

    // Student: change pivot point
    var pivotHeight = 360;

    bodyhead.position.y -= pivotHeight;      // Descendre le bodyhead
    var pivot = new THREE.Object3D();        // Creation d'un objet intermediaire
    pivot.position.y = pivotHeight;          // Remont le pivot

    // bbird.animated = bodyhead;
    bbird.animated = pivot;

    pivot.add(bodyhead);
    bbird.add(support);
    bbird.add(pivot);

    // Shadows
    bbird.traverse(function (object) {
        if (object instanceof THREE.Mesh) {
            object.castShadow = true;
            object.receiveShadow = true;
        }
    });
}


function addToDOM() {
    var container = document.getElementById('webGL');

    var canvas = container.getElementsByTagName('canvas');
    if (canvas.length > 0) {
        container.removeChild(canvas[0]);
    }
    container.appendChild(renderer.domElement);
    container.appendChild(stats.domElement);
}

function drawHelpers() {
    Coordinates.drawGround({ size: 10000 });
    Coordinates.drawGrid({ size: 10000, scale: 0.01 });
}

function animate() {
    window.requestAnimationFrame(animate);
    render();
}

function render() {
    var delta = clock.getDelta();
    cameraControls.update(delta);

    bird.animated.rotation.z += tiltDirection * 0.5 * Math.PI / 180;
    if (bird.animated.rotation.z > 103 * Math.PI / 180) {
        tiltDirection = -1;
        bird.animated.rotation.z = 2 * (103 * Math.PI / 180) - bird.animated.rotation.z;
    } else if (bird.animated.rotation.z < -22 * Math.PI / 180) {
        tiltDirection = 1;
        bird.animated.rotation.z = 2 * (-22 * Math.PI / 180) - bird.animated.rotation.z;
    }

    headlight.position.copy(camera.position);
    stats.update();
    renderer.render(window.scene, camera);
}

try {
    init();
    fillScene();
    drawHelpers();
    addToDOM();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}
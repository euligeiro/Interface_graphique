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
var bCube = true;
var gridX = false;
var gridY = false;
var gridZ = false;
var axes = false;
var ground = true;

function fillScene() {

	var myPolygon = new SquareGeometry();
	// instantiate a loader
	var loader = new THREE.TextureLoader();
	var myTexture = loader.load('textures/ash_uvgrid01.jpg');
	var myPolygonMaterial = new THREE.MeshBasicMaterial({ map: myTexture });
	var polygonObject = new THREE.Mesh(myPolygon, myPolygonMaterial);
	window.scene.add(polygonObject);
}

function SquareGeometry() {

	var triangle = new THREE.BufferGeometry();

	// student should add code within this method

	// generate vertices
	const vertices = new Float32Array([
		0.0, 0.0, 0.0,
		1.0, 0.0, 0.0,
		1.0, 1.0, 0.0,
		0.0, 1.0, 0.0,

	]);

	const uv = new Float32Array([
		0.0, 0.0,
		1.0, 0.0,
		1.0, 1.0,
		0.0, 1.0,
		1.0, 0.5,
	]);

	const indices = new Uint16Array([
		0, 1, 2,       // first triangle:  bottom-left → bottom-right → top-right
		0, 2, 3,
		3, 2, 4,
		3, 4, 0      // second triangle: bottom-left → top-right → top-left
	]);

	triangle.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
	triangle.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

	triangle.setIndex(new THREE.BufferAttribute(indices, 1));

	return triangle;
}

function drawHelpers() {
	// Background grid and axes. Grid step size is 1, axes cross at 0, 0
	Coordinates.drawGrid({ size: 100, scale: 1, orientation: "z", offset: -0.01 });
	Coordinates.drawAxes({ axisLength: 2.1, axisOrientation: "x", axisRadius: 0.004, offset: -0.01 });
	Coordinates.drawAxes({ axisLength: 2.1, axisOrientation: "y", axisRadius: 0.004, offset: -0.01 });
}

function addToDOM() {
	var container = document.getElementById('webGL');
	var canvas = container.getElementsByTagName('canvas');
	if (canvas.length > 0) {
		container.removeChild(canvas[0]);
	}
	container.appendChild(renderer.domElement);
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
	renderer.setClearColor(0xFFFFFF, 1.0);

	// Camera: Y up, X right, Z up
	camera = new THREE.PerspectiveCamera(1, canvasRatio, 50, 150);
	camera.position.set(0.5, 0.5, 100);

	// CONTROLS
	cameraControls = new OrbitControls(camera, renderer.domElement);
	cameraControls.target.set(0.5, 0.5, 0);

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
	fillScene();
	drawHelpers();
	addToDOM();
	animate();
} catch (e) {
	var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
	$('#webGL').append(errorReport + e);
}

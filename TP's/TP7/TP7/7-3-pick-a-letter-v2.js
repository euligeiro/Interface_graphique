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

function SquareGeometry() {

	var triangle = new THREE.BufferGeometry();

	// generate vertices
	const vertices = new Float32Array([
		0.0, 0.0, 0.0,
		1.0, 0.0, 0.0,
		1.0, 1.0, 0.0,

		0.0, 0.0, 0.0,
		1.0, 1.0, 0.0,
		0.0, 1.0, 0.0,
	]);

	// tamanho de cada célula
	const step = 1 / 4;

	// coluna e linha aleatórias (0 a 3)
	const col = Math.round(Math.random() * 3);
	const row = Math.round(Math.random() * 3);

	// coordenadas UV
	const uMin = col * step;
	const uMax = uMin + step;

	const vMin = row * step;
	const vMax = vMin + step;

	// UVs
	const uv = new Float32Array([
		uMin, vMin,
		uMax, vMin,
		uMax, vMax,

		uMin, vMin,
		uMax, vMax,
		uMin, vMax,
	]);


	triangle.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
	triangle.setAttribute('uv', new THREE.BufferAttribute(uv, 2));

	// done: return it.
	return triangle;
}

function fillScene() {

	var myPolygon = new SquareGeometry();
	var myTexture = new THREE.TextureLoader().load('textures/lettergrid.png');
	var myPolygonMaterial = new THREE.MeshBasicMaterial({ map: myTexture });
	var polygonObject = new THREE.Mesh(myPolygon, myPolygonMaterial);
	window.scene.add(polygonObject);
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

function addToDOM() {
	var container = document.getElementById('webGL');
	var canvas = container.getElementsByTagName('canvas');
	if (canvas.length > 0) {
		container.removeChild(canvas[0]);
	}
	container.appendChild(renderer.domElement);
}

function drawHelpers() {
	// Background grid and axes. Grid step size is 1, axes cross at 0, 0
	Coordinates.drawGrid({ size: 100, scale: 1, orientation: "z", offset: -0.01 });
	Coordinates.drawAxes({ axisLength: 2.1, axisOrientation: "x", axisRadius: 0.004, offset: -0.01 });
	Coordinates.drawAxes({ axisLength: 2.1, axisOrientation: "y", axisRadius: 0.004, offset: -0.01 });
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

function setupGui() {

	effectController = {

		alpha: 0.7,
		sred: 0xE5 / 255,
		sgreen: 0x33 / 255,
		sblue: 0x19 / 155,

		dred: 0xE5 / 255,
		dgreen: 0xE5 / 255,
		dblue: 0x66 / 255
	};

}

try {
	init();
	fillScene();
	setupGui();
	drawHelpers();
	addToDOM();
	animate();
} catch (e) {
	var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
	$('#webGL').append(errorReport + e);
}

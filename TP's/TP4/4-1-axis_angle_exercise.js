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

	var cylinderMaterial = new THREE.MeshPhongMaterial({ color: 0xD1F5FD, specular: 0xD1F5FD, shininess: 100 });

	// get two diagonally-opposite corners of the cube and compute the
	// cylinder axis direction and length
	var maxCorner = new THREE.Vector3(1, 1, 1);
	var minCorner = new THREE.Vector3(-1, -1, -1);
	// note how you can chain one operation on to another:
	var cylAxis = new THREE.Vector3().subVectors(maxCorner, minCorner);
	var cylLength = cylAxis.length();

	// take dot product of cylAxis and up vector to get cosine of angle
	cylAxis.normalize();
	var theta = Math.acos(cylAxis.dot(new THREE.Vector3(0, 1, 0)));
	// or just simply theta = Math.acos( cylAxis.y );

	// YOUR CODE HERE
	var cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(0.2, 0.2, cylLength, 32), cylinderMaterial);
	var rotationAxis = new THREE.Vector3(1, 0, -1);
	// makeRotationAxis wants its axis normalized
	rotationAxis.normalize();
	// don't use position, rotation, scale
	cylinder.matrixAutoUpdate = false;
	cylinder.matrix.makeRotationAxis(rotationAxis, theta);
	window.scene.add(cylinder);

	// Cylinder 2
	var cylinder2 = new THREE.Mesh(
		new THREE.CylinderGeometry(0.2, 0.2, cylLength, 32), cylinderMaterial);
	var dir2 = new THREE.Vector3(1, 1, 0).normalize();
	var theta2 = Math.acos(dir2.dot(new THREE.Vector3(0, 1, 0)));
	var axis2 = new THREE.Vector3(1, 1, -1).normalize();
	cylinder2.matrixAutoUpdate = false;
	cylinder2.matrix.makeRotationAxis(axis2, theta2);
	window.scene.add(cylinder2);

	// Cylinder 3
	var cylinder3 = new THREE.Mesh(
		new THREE.CylinderGeometry(0.2, 0.2, cylLength, 32), cylinderMaterial);
	var dir3 = new THREE.Vector3(0, 1, 1).normalize();
	var theta3 = Math.acos(dir3.dot(new THREE.Vector3(0, 1, 0)));
	var axis3 = new THREE.Vector3(1, -1, 1).normalize();
	cylinder3.matrixAutoUpdate = false;
	cylinder3.matrix.makeRotationAxis(axis3, theta3);
	window.scene.add(cylinder3);

	// Cylinder 4
	var cylinder4 = new THREE.Mesh(
		new THREE.CylinderGeometry(0.2, 0.2, cylLength, 32), cylinderMaterial);
	var dir4 = new THREE.Vector3(-1, 0, 1).normalize();
	var theta4 = Math.acos(dir4.dot(new THREE.Vector3(0, 1, 0)));
	var axis4 = new THREE.Vector3(-1, 1, 1).normalize();
	cylinder4.matrixAutoUpdate = false;
	cylinder4.matrix.makeRotationAxis(axis4, theta4);
	window.scene.add(cylinder4);


}

function drawHelpers() {
	if (ground) {
		Coordinates.drawGround({ size: 100 });
	}
	if (gridX) {
		Coordinates.drawGrid({ size: 100, scale: 1 });
	}
	if (gridY) {
		Coordinates.drawGrid({ size: 100, scale: 1, orientation: "y" });
	}
	if (gridZ) {
		Coordinates.drawGrid({ size: 100, scale: 1, orientation: "z" });
	}
	if (axes) {
		Coordinates.drawAllAxes({ axisLength: 5, axisRadius: 0.01, axisTess: 50 });
	}

	if (bCube) {
		var cubeMaterial = new THREE.MeshLambertMaterial(
			{ color: 0xFFFFFF, opacity: 0.7, transparent: true });
		var cube = new THREE.Mesh(
			new THREE.BoxGeometry(2, 2, 2), cubeMaterial);
		scene.add(cube);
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
	// CONTROLS
	cameraControls = new OrbitControls(camera, renderer.domElement);
	camera.position.set(-7, 7, 2);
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

	if (effectController.newCube !== bCube || effectController.newGridX !== gridX || effectController.newGridY !== gridY || effectController.newGridZ !== gridZ || effectController.newGround !== ground || effectController.newAxes !== axes) {
		bCube = effectController.newCube;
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

		newCube: bCube,
		newGridX: gridX,
		newGridY: gridY,
		newGridZ: gridZ,
		newGround: ground,
		newAxes: axes
	};

	var gui = new dat.GUI();
	gui.add(effectController, "newCube").name("Show cube");
	gui.add(effectController, "newGridX").name("Show XZ grid");
	gui.add(effectController, "newGridY").name("Show YZ grid");
	gui.add(effectController, "newGridZ").name("Show XY grid");
	gui.add(effectController, "newGround").name("Show ground");
	gui.add(effectController, "newAxes").name("Show axes");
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
	$('#container').append(errorReport + e);
}


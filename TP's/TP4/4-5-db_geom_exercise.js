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

function createDrinkingBird() {
	// MATERIALS
	var headMaterial = new THREE.MeshLambertMaterial();
	headMaterial.color.r = 104 / 255;
	headMaterial.color.g = 1 / 255;
	headMaterial.color.b = 5 / 255;

	var hatMaterial = new THREE.MeshPhongMaterial({ shininess: 100 });
	hatMaterial.color.r = 24 / 255;
	hatMaterial.color.g = 38 / 255;
	hatMaterial.color.b = 77 / 255;
	hatMaterial.specular.setRGB(0.5, 0.5, 0.5);

	var bodyMaterial = new THREE.MeshPhongMaterial({ shininess: 100 });
	bodyMaterial.color.setRGB(31 / 255, 86 / 255, 169 / 255);
	bodyMaterial.specular.setRGB(0.5, 0.5, 0.5);

	var glassMaterial = new THREE.MeshPhongMaterial({ color: 0x0, specular: 0xFFFFFF, shininess: 100, opacity: 0.3, transparent: true });

	var legMaterial = new THREE.MeshPhongMaterial({ shininess: 4 });
	legMaterial.color.setHex(0xAdA79b);
	legMaterial.specular.setRGB(0.5, 0.5, 0.5);

	var footMaterial = new THREE.MeshPhongMaterial({ color: 0x960f0b, shininess: 30 });
	footMaterial.specular.setRGB(0.5, 0.5, 0.5);

	var sphere, cylinder, cube;

	var bevelRadius = 1.9;	// TODO: 2.0 causes some geometry bug.

	// MODELS
	// base
	cube = new THREE.Mesh(
		new THREE.BoxGeometry(20 + 64 + 110, 4, 2 * 77 + 12, bevelRadius), footMaterial);
	cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
	cube.position.y = 4 / 2;	// half of height
	cube.position.z = 0;	// centered at origin
	window.scene.add(cube);

	// feet
	cube = new THREE.Mesh(
		new THREE.BoxGeometry(20 + 64 + 110, 52, 6, bevelRadius), footMaterial);
	cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
	cube.position.y = 52 / 2;	// half of height
	cube.position.z = 77 + 6 / 2;	// offset 77 + half of depth 6/2
	window.scene.add(cube);

	cube = new THREE.Mesh(
		new THREE.BoxGeometry(20 + 64 + 110, 52, 6, bevelRadius), footMaterial);
	cube.position.x = -45;	// (20+32) - half of width (20+64+110)/2
	cube.position.y = 52 / 2;	// half of height
	cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
	window.scene.add(cube);

	cube = new THREE.Mesh(
		new THREE.BoxGeometry(64, 104, 6, bevelRadius), footMaterial);
	cube.position.x = 0;	// centered on origin along X
	cube.position.y = 104 / 2;
	cube.position.z = 77 + 6 / 2;	// negative offset 77 + half of depth 6/2
	window.scene.add(cube);

	cube = new THREE.Mesh(
		new THREE.BoxGeometry(64, 104, 6, bevelRadius), footMaterial);
	cube.position.x = 0;	// centered on origin along X
	cube.position.y = 104 / 2;
	cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
	window.scene.add(cube);

	// legs
	cube = new THREE.Mesh(
		new THREE.BoxGeometry(60, 282 + 4, 4, bevelRadius), legMaterial);
	cube.position.x = 0;	// centered on origin along X
	cube.position.y = 104 + 282 / 2 - 2;
	cube.position.z = 77 + 6 / 2;	// negative offset 77 + half of depth 6/2
	window.scene.add(cube);

	cube = new THREE.Mesh(
		new THREE.BoxGeometry(60, 282 + 4, 4, bevelRadius), legMaterial);
	cube.position.x = 0;	// centered on origin along X
	cube.position.y = 104 + 282 / 2 - 2;
	cube.position.z = -(77 + 6 / 2);	// negative offset 77 + half of depth 6/2
	window.scene.add(cube);

	// body
	sphere = new THREE.Mesh(
		new THREE.SphereGeometry(104 / 2, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI), bodyMaterial);
	sphere.position.x = 0;
	sphere.position.y = 160;
	sphere.position.z = 0;
	window.scene.add(sphere);

	// cap for top of hemisphere
	cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(104 / 2, 104 / 2, 0, 32), bodyMaterial);
	cylinder.position.x = 0;
	cylinder.position.y = 160;
	cylinder.position.z = 0;
	window.scene.add(cylinder);

	cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(12 / 2, 12 / 2, 390 - 100, 32), bodyMaterial);
	cylinder.position.x = 0;
	cylinder.position.y = 160 + 390 / 2 - 100;
	cylinder.position.z = 0;
	window.scene.add(cylinder);

	// glass stem
	sphere = new THREE.Mesh(
		new THREE.SphereGeometry(116 / 2, 32, 16), glassMaterial);
	sphere.position.x = 0;
	sphere.position.y = 160;
	sphere.position.z = 0;
	window.scene.add(sphere);

	cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(24 / 2, 24 / 2, 390, 32), glassMaterial);
	cylinder.position.x = 0;
	cylinder.position.y = 160 + 390 / 2;
	cylinder.position.z = 0;
	window.scene.add(cylinder);

	// head
	sphere = new THREE.Mesh(
		new THREE.SphereGeometry(104 / 2, 32, 16), headMaterial);
	sphere.position.x = 0;
	sphere.position.y = 160 + 390;
	sphere.position.z = 0;
	window.scene.add(sphere);

	// hat
	cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(142 / 2, 142 / 2, 10, 32), hatMaterial);
	cylinder.position.x = 0;
	cylinder.position.y = 160 + 390 + 40 + 10 / 2;
	cylinder.position.z = 0;
	window.scene.add(cylinder);

	cylinder = new THREE.Mesh(
		new THREE.CylinderGeometry(80 / 2, 80 / 2, 70, 32), hatMaterial);
	cylinder.position.x = 0;
	cylinder.position.y = 160 + 390 + 40 + 10 + 70 / 2;
	cylinder.position.z = 0;
	window.scene.add(cylinder);

	var crossbarMaterial = new THREE.MeshPhongMaterial({ color: 0x808080, specular: 0xFFFFFF, shininess: 400 });
	var eyeMaterial = new THREE.MeshPhongMaterial({ color: 0x000000, specular: 0x303030, shininess: 4 });

	// YOUR CODE HERE
	// Add a crossbar support, a nose, and eyes.
	// Crossbar: use crossbarMaterial and
	//   THREE.CylinderGeometry( XX, XX, XX, 32 ) for the tessellation.
	//   The cylinder should have a radius of 5, length 200 and be at height Y=360
	//   and rotated 90 degrees into position.
	// Nose: use headMaterial and
	//   THREE.CylinderGeometry( XX, XX, XX, 32 ) for the tessellation.
	//   The cone should have a radius of 6 at the tip, 14 at the bottom, height 70
	//   It should be rotated 90 degrees and put into position at -70, 530.
	// Eyes: use eyeMaterial and
	//   THREE.SphereGeometry( XX, 32, 16 ) for the tessellation.
	//   Each sphere should have radius of 10 and be moved to X=-48, Y=560,
	//   then rotated 20 degrees left and right to make a pair.

	// YOUR CODE HERE
	var face = new THREE.Object3D();

	var crossbar = new THREE.Mesh(
		new THREE.CylinderGeometry( 5, 5, 200, 32 ),
		crossbarMaterial
	);
	
	crossbar.rotation.x = Math.PI / 2;
	crossbar.position.set( 0, 360, 0 );
	face.add( crossbar );

	var nose = new THREE.Mesh(
		new THREE.CylinderGeometry( 6, 14, 70, 32 ),
		headMaterial
	);
	
	nose.rotation.z = Math.PI / 2;
	
	nose.position.set( -70 + 70/2, 530, 0 );
	face.add( nose );

	var eyeLeft = new THREE.Mesh(
		new THREE.SphereGeometry( 10, 32, 16 ),
		eyeMaterial
	);
	var eyeRight = eyeLeft.clone();

	
	eyeLeft.position.set( -48, 560, 0 );
	eyeRight.position.set( -48, 560, 0 );

	
	var angle = 20 * Math.PI / 180;
	eyeLeft.position.z = 10;   
	eyeRight.position.z = -10;

	face.add( eyeLeft );
	face.add( eyeRight );

	
	window.scene.add( face );


}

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
	camera = new THREE.PerspectiveCamera(40, canvasRatio, 1, 10000);
	camera.position.set(-384, 758, -492);
	// CONTROLS
	cameraControls = new OrbitControls(camera, renderer.domElement);
	cameraControls.target.set(0, 475, 0);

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
		createDrinkingBird();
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

try {
	init();
	fillScene();
	createDrinkingBird();
	drawHelpers();
	setupGui();
	addToDOM();
	animate();
} catch (e) {
	var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
	$('#container').append(errorReport + e);
}

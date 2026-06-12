"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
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
var bCube = true;
var gridX = false;
var gridY = false;
var gridZ = false;
var axes = false;
var ground = true;
var teapotSize = 400;
import { TeapotGeometry } from './TeapotGeometry.js';

function createMaterial() {
	// MATERIALS
	// Student: use the texture 'textures/water.jpg'
	var textureLoader = new THREE.TextureLoader();
	var normalTexture = textureLoader.load('textures/normal.png');
	var material = new THREE.MeshPhongMaterial( { shininess: 50, specularMap: normalTexture, normalMap : normalTexture } );
	material.color.setHSL( 0.09, 0.46, 0.2 );
	material.specular.setHSL( 0.09, 0.46, 1.0 );

	return material;
}

function fillScene() {
	// LIGHTS
	window.scene.add( new THREE.AmbientLight( 0x333333 ) );
	var light = new THREE.DirectionalLight( 0xFFFFFF, 0.9 );
	light.position.set( 200, 300, 500 );
	window.scene.add( light );
	light = new THREE.DirectionalLight( 0xFFFFFF, 0.7 );
	light.position.set( -200, -100, -400 );
	window.scene.add( light );

	var material = createMaterial();
	var teapot = new THREE.Mesh(
		new TeapotGeometry( teapotSize,
			8, true, true, true, true, true ),
		material );

	window.scene.add( teapot );
}

function init() {
	var canvasWidth = 846;
	var canvasHeight = 494;

	// CAMERA

	camera = new THREE.PerspectiveCamera( 45, canvasWidth/ canvasHeight, 100, 20000 );
	camera.position.set( -222, 494, 1746 );

	// RENDERER

	renderer = new THREE.WebGLRenderer( { antialias: true } );
	renderer.setSize( canvasWidth, canvasHeight );
	renderer.setClearColor( 0xAAAAAA, 1.0 );
	renderer.gammaInput = true;
	renderer.gammaOutput = true;

	// CONTROLS
	cameraControls = new OrbitControls( camera, renderer.domElement );
	cameraControls.target.set(0, -160, 0);

}

function addToDOM() {
	var container = document.getElementById( 'webGL');
	var canvas = container.getElementsByTagName('canvas');
	if (canvas.length>0) {
		container.removeChild(canvas[0]);
	}
	container.appendChild( renderer.domElement );
}

function animate() {

	requestAnimationFrame( animate );
	render();

}

function render() {
	var delta = clock.getDelta();
	cameraControls.update( delta );

	renderer.render( scene, camera );
}


try {
	init();
	fillScene();
	addToDOM();
	animate();
} catch(e) {
	var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
	$('#webGL').append(errorReport+e);
}

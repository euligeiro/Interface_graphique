"use strict";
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

var teapotMaterial;

function createMaterial() {

    const vertexShader = `
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
            vNormal = normalize(normalMatrix * normal);
            vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;

            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
    `;

    const fragmentShader = `
        uniform vec3 baseColor;
        uniform vec3 lightDirection;
        uniform vec3 lightColor;
        uniform float shininess;

        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {

            vec3 N = normalize(vNormal);
            vec3 L = normalize(lightDirection);
            vec3 V = normalize(-vPosition);
            vec3 H = normalize(L + V);

            float diff = max(dot(N, L), 0.0);
            float spec = pow(max(dot(N, H), 0.0), shininess);

            vec3 color =
                baseColor * diff +
                lightColor * spec;

            gl_FragColor = vec4(color, 1.0);
        }
    `;

    return new THREE.ShaderMaterial({
        uniforms: {
            baseColor:     { value: new THREE.Color(1.0, 0.5, 0.1) }, // orange
            lightDirection:{ value: new THREE.Vector3(0.5, 1.0, 0.3).normalize() },
            lightColor:    { value: new THREE.Color(1.0, 1.0, 1.0) },
            shininess:     { value: 120.0 }
        },
        vertexShader,
        fragmentShader
    });
}





function fillScene() {
	// LIGHTS - Lumière ambiante uniquement
	window.scene.add( new THREE.AmbientLight( 0xFFFFFF ) );

	// Utilisation du matériau avec bruit sur la théière
	teapotMaterial = createMaterial();
	var teapot = new THREE.Mesh(
		new TeapotGeometry( teapotSize,
			8, true, true, true, true, true ),
		teapotMaterial );

	window.scene.add( teapot );
}

function setupGUI() {
	effectController = {
		noiseScale: 0.06
	};

	var gui = new dat.GUI();
	gui.add(effectController, "noiseScale", 0.001, 0.1).name("Facteur k").onChange(function(value) {
		teapotMaterial.uniforms.noiseScale.value = value;
	});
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
    const delta = clock.getDelta();
    cameraControls.update(delta);

    // teapotMaterial.uniforms.time.value += delta; // ❌ à enlever

    renderer.render(scene, camera);
}




try {
	init();
	fillScene();
	//setupGUI();
	addToDOM();
	animate();
} catch(e) {
	var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
	$('#webGL').append(errorReport+e);
	console.error(e);
}
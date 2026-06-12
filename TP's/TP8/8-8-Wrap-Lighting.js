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

function createMaterial() {
	// Paramètre wrap pour l'éclairage enveloppant (plus élevé pour l'argile)
	var wrapValue = 0.6; // Valeur plus élevée pour simuler la subsurface scattering de l'argile
	
	// Vertex Shader
	var vertexShader = `
		varying vec3 vNormal;
		varying vec3 vViewPosition;
		
		void main() {
			// Position normale transformée
			vNormal = normalize(normalMatrix * normal);
			
			// Position du vertex dans l'espace vue
			vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
			vViewPosition = -mvPosition.xyz;
			
			gl_Position = projectionMatrix * mvPosition;
		}
	`;
	
	// Fragment Shader avec Wrap Lighting pour argile
	// Fragment Shader avec Wrap Lighting pour argile
var fragmentShader = `
	uniform vec3 diffuseColor;
	uniform vec3 specularColor;
	uniform float shininess;
	uniform float wrap;
	uniform vec3 ambientLight;
	uniform vec3 directionalLightColor[2];
	uniform vec3 directionalLightDirection[2];
	
	varying vec3 vNormal;
	varying vec3 vViewPosition;
	
	void main() {
		vec3 normal = normalize(vNormal);
		vec3 viewDir = normalize(vViewPosition);
		
		// Lumière ambiante
		vec3 totalLight = ambientLight * diffuseColor;
		
		// Calcul pour chaque lumière directionnelle
		for(int i = 0; i < 2; i++) {
			vec3 lightDir = normalize(directionalLightDirection[i]);
			
			// Wrap Lighting: max(N·L + wrap / (1 + wrap), 0)
			float NdotL = dot(normal, lightDir);
			float wrapDiffuse = max(NdotL + wrap / (1.0 + wrap), 0.0);
			
			// Composante diffuse avec wrap lighting
			vec3 diffuse = wrapDiffuse * diffuseColor * directionalLightColor[i];
			
			// Composante spéculaire (très atténuée pour l'argile)
			vec3 halfVector = normalize(lightDir + viewDir);
			float NdotH = max(dot(normal, halfVector), 0.0);
			float specularIntensity = pow(NdotH, shininess);
			vec3 specular = specularIntensity * specularColor * directionalLightColor[i];
			
			totalLight += diffuse + specular;
		}
		
		gl_FragColor = vec4(totalLight, 1.0);
	}
`;
	
	// Couleur argile spécifique #b7a288
	var clayDiffuse = new THREE.Color(0xb7a58e);  // Couleur beige clair de l'argile
	var claySpecular = new THREE.Color(0.2, 0.2, 0.2);   // Spéculaire très faible pour surface mate
	
	// Création du matériau avec ShaderMaterial
	var material = new THREE.ShaderMaterial({
		uniforms: {
			diffuseColor: { value: clayDiffuse },
			specularColor: { value: claySpecular },
			shininess: { value: 10.0 },  // Très faible pour surface mate de l'argile
			wrap: { value: wrapValue },
			ambientLight: { value: new THREE.Color(0x333333) },
			directionalLightColor: { 
				value: [
					new THREE.Color(0xFFFFFF).multiplyScalar(0.6),
					new THREE.Color(0xFFFFFF).multiplyScalar(0.1)
				]
			},
			directionalLightDirection: { 
				value: [
					new THREE.Vector3(200, 300, 500).normalize(),
					new THREE.Vector3(-200, -100, -400).normalize()
				]
			}
		},
		vertexShader: vertexShader,
		fragmentShader: fragmentShader
	});
	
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

	// Utilisation du matériau argile avec wrap lighting sur la théière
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
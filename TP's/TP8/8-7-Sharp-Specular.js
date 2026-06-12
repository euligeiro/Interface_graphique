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

// Shader personnalisé avec spécularité à seuil
var vertexShader = `
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
        // Transformation de la normale dans l'espace monde
        vNormal = normalize(normalMatrix * normal);
        
        // Position dans l'espace vue
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vViewPosition = -mvPosition.xyz;
        
        gl_Position = projectionMatrix * mvPosition;
    }
`;

var fragmentShader = `
    uniform vec3 uDiffuseColor;
    uniform vec3 uSpecularColor;
    uniform float uShininess;
    uniform float uDropoff;
    uniform vec3 uAmbientLight;
    uniform vec3 uLightPosition1;
    uniform vec3 uLightColor1;
    uniform float uLightIntensity1;
    uniform vec3 uLightPosition2;
    uniform vec3 uLightColor2;
    uniform float uLightIntensity2;
    
    varying vec3 vNormal;
    varying vec3 vViewPosition;
    
    void main() {
        vec3 normal = normalize(vNormal);
        vec3 viewDir = normalize(vViewPosition);
        
        // Lumière ambiante
        vec3 ambient = uAmbientLight * uDiffuseColor;
        
        vec3 totalDiffuse = vec3(0.0);
        vec3 totalSpecular = vec3(0.0);
        
        // Première lumière
        vec3 lightDir1 = normalize(uLightPosition1 - vViewPosition);
        vec3 halfVector1 = normalize(lightDir1 + viewDir);
        
        // Diffuse
        float diffuse1 = max(dot(normal, lightDir1), 0.0);
        totalDiffuse += uLightColor1 * uLightIntensity1 * diffuse1 * uDiffuseColor;
        
        // Spéculaire avec seuil (Blinn-Phong)
        float specAngle1 = max(dot(normal, halfVector1), 0.0);
        float specular1 = pow(specAngle1, uShininess);
        
        // Application du seuil uDropoff
        if (specular1 < uDropoff) {
            specular1 = 0.0;
        } else {
            specular1 = 1.0;
        }
        
        totalSpecular += uLightColor1 * uLightIntensity1 * specular1 * uSpecularColor;
        
        // Deuxième lumière
        vec3 lightDir2 = normalize(uLightPosition2 - vViewPosition);
        vec3 halfVector2 = normalize(lightDir2 + viewDir);
        
        // Diffuse
        float diffuse2 = max(dot(normal, lightDir2), 0.0);
        totalDiffuse += uLightColor2 * uLightIntensity2 * diffuse2 * uDiffuseColor;
        
        // Spéculaire avec seuil (Blinn-Phong)
        float specAngle2 = max(dot(normal, halfVector2), 0.0);
        float specular2 = pow(specAngle2, uShininess);
        
        // Application du seuil uDropoff
        if (specular2 < uDropoff) {
            specular2 = 0.0;
        } else {
            specular2 = 1.0;
        }
        
        totalSpecular += uLightColor2 * uLightIntensity2 * specular2 * uSpecularColor;
        
        // Couleur finale
        vec3 finalColor = ambient + totalDiffuse + totalSpecular;
        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

function createMaterial() {
    // Création du matériau avec shader personnalisé
    var material = new THREE.ShaderMaterial({
        uniforms: {
            uDiffuseColor: { value: new THREE.Color(0xB8986E) }, // Brun clair/beige pour la théière
            uSpecularColor: { value: new THREE.Color(0x877561) }, // Beige/taupe pour les reflets
            uShininess: { value: 200.0 }, // Brillance élevée pour une théière neuve
            uDropoff: { value: 0.1 }, // Seuil bas pour avoir plus de zone spéculaire
            uAmbientLight: { value: new THREE.Color(0xFFFFFF) }, // Lumière ambiante au maximum
            uLightPosition1: { value: new THREE.Vector3(200, 300, 500) },
            uLightColor1: { value: new THREE.Color(0xFFFFFF) }, // Lumière blanche
            uLightIntensity1: { value: 3.0 },
            uLightPosition2: { value: new THREE.Vector3(-200, -100, -400) },
            uLightColor2: { value: new THREE.Color(0xFFFFFF) }, // Lumière blanche
            uLightIntensity2: { value: 2.5 }
        },
        vertexShader: vertexShader,
        fragmentShader: fragmentShader
    });

    return material;
}

function fillScene() {
    // LIGHTS (déclarées pour référence, mais gérées dans le shader)
    window.scene.add( new THREE.AmbientLight( 0xFFFFFF ) );
    var light = new THREE.DirectionalLight( 0xFFFFFF, 3.0 );
    light.position.set( 200, 300, 500 );
    window.scene.add( light );
    light = new THREE.DirectionalLight( 0xFFFFFF, 2.5 );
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
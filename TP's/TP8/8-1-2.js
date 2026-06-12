"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js'; // Décommentez si vous avez besoin de dat.GUI

var camera, renderer;
var material;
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
var teapotSize = 400;
import { TeapotGeometry } from './TeapotGeometry.js';


function createMaterial() {



    var material = new THREE.ShaderMaterial({

        uniforms: {
            uBorder: { value: 0.2 },
            uKd: { value: 1.0 },
            uColor: { value: new THREE.Color(0.45, 0.30, 0.15) }, // terre
            lightColor: { value: new THREE.Color(1.0, 1.0, 1.0) },
            lightDir: { value: new THREE.Vector3(0.5, 0.8, 1.0).normalize() }
        },

        vertexShader: `
            varying vec3 vNormal;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,

        
        fragmentShader: `
            uniform float uBorder;
			uniform float uKd;
			uniform vec3 uColor;
			uniform vec3 lightColor;
			uniform vec3 lightDir;
			varying vec3 vNormal;


            void main() {

            /*Utiliser 2 valeurs de seuils sur 
        la composante diffuse : 0.6 et -0.2
        pour séparer la valeur en 1.0, 0.7 et 0.3*/ 

                float dotProduct = dot(normalize(vNormal), normalize(lightDir)); //produit scalaire

                float diffuse;

            if (dotProduct > 0.6) {
                diffuse = 1.0;   
            }
            else if (dotProduct > -0.2) {
                diffuse = 0.7;   
            }
            else {
                diffuse = 0.3;   
            }


				vec3 finalColor = uColor * lightColor * uKd * diffuse;
				gl_FragColor = vec4(finalColor, 1.0);



            }
        `
    });


    return material;
}

function setupGui() {

    effectController = {
        border: 0.5,
        kd: 0.7,

        matColor: [157, 126, 95],   // couleur de la théière #9d7e5f
        lightColor: [255, 255, 255],

        lightX: 1,
        lightY: 0.14,
        lightZ: 1.0
    };

    var gui = new dat.GUI();

    var f1 = gui.addFolder("Material control");
    f1.add(effectController, "kd", 0.0, 2.0, 0.01).name("kd");
    f1.add(effectController, "border", 0.0, 1.0, 0.01).name("border");

    var f2 = gui.addFolder("Material color");
    f2.addColor(effectController, "matColor").name("Color");

    var f3 = gui.addFolder("Light color");
    f3.addColor(effectController, "lightColor");

    var f4 = gui.addFolder("Light direction");
    f4.add(effectController, "lightX", -1.0, 1.0, 0.01);
    f4.add(effectController, "lightY", -1.0, 1.0, 0.01);
    f4.add(effectController, "lightZ", -1.0, 1.0, 0.01);
}


function fillScene() {
    // LIGHTS
    window.scene.add(new THREE.AmbientLight(0x333333));
    var light = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light.position.set(200, 300, 500);
    window.scene.add(light);
    light = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light.position.set(-200, -100, -400);
    window.scene.add(light);

    material = createMaterial();
    var teapot = new THREE.Mesh(
        new TeapotGeometry(teapotSize,
            8, true, true, true, true, true),
        material);

    window.scene.add(teapot);
}

function init() {
    var canvasWidth = 846;
    var canvasHeight = 494;

    // CAMERA

    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 100, 20000);
    camera.position.set(-222, 494, 1746);

    // RENDERER

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xAAAAAA, 1.0);
    renderer.gammaInput = true;
    renderer.gammaOutput = true;

    // CONTROLS
    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, -160, 0);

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

    requestAnimationFrame(animate);
    render();

}

function render() {

    var delta = clock.getDelta();
    cameraControls.update(delta);

    //mise à jour des uniformes de chaque frame
    material.uniforms.uBorder.value = effectController.border;
    material.uniforms.uKd.value = effectController.kd;

    material.uniforms.uColor.value.setRGB(
        effectController.matColor[0] / 255,
        effectController.matColor[1] / 255,
        effectController.matColor[2] / 255
    );

    material.uniforms.lightColor.value.setRGB(
        effectController.lightColor[0] / 255,
        effectController.lightColor[1] / 255,
        effectController.lightColor[2] / 255
    );

    material.uniforms.lightDir.value.set(
        effectController.lightX,
        effectController.lightY,
        effectController.lightZ
    ).normalize();

    renderer.render(window.scene, camera);

}


try {
    init();
    fillScene();
    addToDOM();
    setupGui();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}
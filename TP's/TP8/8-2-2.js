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
            uKd: { value: 1.0 },
            uColor: { value: new THREE.Color(0.341, 0.729, 0.812) }, // #57bacf
            uScaleX: { value: 1.0 },
            uScaleY: { value: 1.0 },
            uScaleZ: { value: 1.0 },
        },

        vertexShader: `
            varying vec3 vModelPosition;

            void main() {
                vModelPosition = position; // coordonnées locales
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }

        `,

        fragmentShader: `
            uniform float uKd;
            uniform vec3 uColor;
            uniform float uScaleX;
            uniform float uScaleY;
            uniform float uScaleZ;
            varying vec3 vModelPosition;
            
            void main() {
            // Calcul de la valeur de la texture procédurale
            float wave = 0.5 + 0.5 * sin(uScaleX * vModelPosition.x) 
                          * sin(uScaleY * vModelPosition.y) 
                          * sin(uScaleZ * vModelPosition.z);
    
        vec3 finalColor = uColor * uKd * wave; // diffuse multiplié par la couleur
        gl_FragColor = vec4(finalColor, 1.0);
        }
        `
    });


    return material;
}

function setupGui() {

    effectController = {
        kd: 0.7,
        uScaleX: 0.4,
        uScaleY: 0.2,
        uScaleZ: 0.8,

        matColor: [68, 142, 124],   // couleur #448e7c
        lightColor: [255, 255, 255],

        lightX: 1,
        lightY: 0.14,
        lightZ: 1.0
    };

    var gui = new dat.GUI();

    var f1 = gui.addFolder("Material control");
    f1.add(effectController, "kd", 0.0, 2.0, 0.01).name("kd");
    f1.add(effectController, "uScaleX", 0.0, 10.0, 0.01).name("function ScaleX");
    f1.add(effectController, "uScaleY", 0.0, 10.0, 0.01).name("funciton ScaleY");
    f1.add(effectController, "uScaleZ", 0.0, 10.0, 0.01).name("fucntion ScaleZ");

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
    material.uniforms.uKd.value = effectController.kd;
    material.uniforms.uScaleX.value = effectController.uScaleX;
    material.uniforms.uScaleY.value = effectController.uScaleY;
    material.uniforms.uScaleZ.value = effectController.uScaleZ;


    material.uniforms.uColor.value.setRGB(
        effectController.matColor[0] / 255,
        effectController.matColor[1] / 255,
        effectController.matColor[2] / 255
    );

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
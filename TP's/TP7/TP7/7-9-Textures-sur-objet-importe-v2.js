
"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';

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
var teapotSize = 400;

function fillScene() {

    // LIGHTS
    window.scene.add(new THREE.AmbientLight(0x333333));

    var light = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light.position.set(-1300, 700, 1240);

    window.scene.add(light);

    light = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light.position.set(1000, -500, -1200);

    window.scene.add(light);

    const skyboxTexture = new THREE.CubeTextureLoader()
        .setPath('textures/skybox/')
        .load([
            'px.jpg', 'nx.jpg',
            'py.jpg', 'ny.jpg',
            'pz.jpg', 'nz.jpg'
        ]);

    window.scene.background = skyboxTexture;

    const mtlLoader = new MTLLoader();
    mtlLoader.setPath('greek_vase2/');

    mtlLoader.load('greek_vase2.mtl', function (materials) {
        materials.preload();

        const objLoader = new OBJLoader();
        objLoader.setMaterials(materials);
        objLoader.setPath('greek_vase2/');


        objLoader.load('greek_vase2.obj', function (object) {

            const textureLoader = new THREE.TextureLoader();
            const normalMap = textureLoader.load('greek_vase2/vt2_specular.png');

            object.traverse(function (child) {
                if (child instanceof THREE.Mesh) {
                    child.geometry.computeVertexNormals();

                    child.material.envMap = skyboxTexture; 
                    child.material.reflectivity = 0.7;     
                    child.material.combine =THREE.MixOperation; 
                    child.material.normalMap = normalMap;
                    child.material.normalScale = new THREE.Vector2(0, 1);
                    child.material.shininess = 10;  
                }
            });

            scene.add(object);


            const box = new THREE.Box3().setFromObject(object);
            const center = box.getCenter(new THREE.Vector3());
            object.position.sub(center);
        });
    });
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

// EVENT HANDLERS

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

    renderer.render(scene, camera);
}

try {
    init();
    fillScene();
    addToDOM();
    animate();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}


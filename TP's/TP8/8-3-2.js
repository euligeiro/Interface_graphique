"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TeapotGeometry } from './TeapotGeometry.js';

var camera, renderer, material;
var cameraControls;
var clock = new THREE.Clock();
var teapotSize = 400;

window.scene = new THREE.Scene();

function createMaterial(teapotGeometry) {

    // Calcul du bounding box pour normaliser les positions
    teapotGeometry.computeBoundingBox();
    const bbox = teapotGeometry.boundingBox;

    const min = bbox.min;
    const max = bbox.max;
    const size = new THREE.Vector3();
    size.subVectors(max, min); // taille de la boîte

    // Shader qui applique un dégradé RGB basé sur la position
    const mat = new THREE.ShaderMaterial({
        vertexShader: `
            varying vec3 vPosition;
            void main() {
                vPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `,
        fragmentShader: `
            varying vec3 vPosition;
            uniform vec3 minPos;
            uniform vec3 size;

            void main() {
                // Normaliser chaque coordonnée de 0 à 1
                float r = (vPosition.x - minPos.x) / size.x;
                float g = (vPosition.y - minPos.y) / size.y; // vert en haut
                float b = (vPosition.z - minPos.z) / size.z;

                gl_FragColor = vec4(r, g, b, 1.0);
            }
        `,
        uniforms: {
            minPos: { value: min },
            size: { value: size }
        },
        side: THREE.DoubleSide
    });

    return mat;
}

function fillScene() {
    // Lights
    window.scene.add(new THREE.AmbientLight(0x333333));
    const light1 = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light1.position.set(200, 300, 500);
    window.scene.add(light1);

    const light2 = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light2.position.set(-200, -100, -400);
    window.scene.add(light2);

    // Théière
    const teapotGeometry = new TeapotGeometry(teapotSize, 8, true, true, true, true, true);

    // Calculer la bounding box avant de l’utiliser
    teapotGeometry.computeBoundingBox();
    const bbox = teapotGeometry.boundingBox;

    // Centrage autour de l'origine
    const center = new THREE.Vector3();
    bbox.getCenter(center);
    teapotGeometry.translate(-center.x, -center.y, -center.z);

    // Créer le shader avec bounding box
    material = createMaterial(teapotGeometry);

    const teapot = new THREE.Mesh(teapotGeometry, material);
    window.scene.add(teapot);
}


function init() {
    const canvasWidth = 846;
    const canvasHeight = 494;

    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 100, 20000);
    camera.position.set(-222, 494, 1746);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xAAAAAA, 1.0);
    renderer.gammaInput = true;
    renderer.gammaOutput = true;

    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, 0, 0);
}

function addToDOM() {
    const container = document.getElementById('webGL');
    const canvas = container.getElementsByTagName('canvas');
    if (canvas.length > 0) container.removeChild(canvas[0]);
    container.appendChild(renderer.domElement);
}

function animate() {
    requestAnimationFrame(animate);
    render();
}

function render() {
    const delta = clock.getDelta();
    cameraControls.update(delta);
    renderer.render(window.scene, camera);
}

try {
    init();
    fillScene();
    addToDOM();
    animate();
} catch (e) {
    const errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    $('#webGL').append(errorReport + e);
}

"use strict";

/*global THREE, document, window*/

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
// import { Coordinates } from './lib/Coordinates.js'; // Optionnel pour le debug

let scene, camera, renderer, controls;

function init() {

    const width = 846;
    const height = 494;
    const canvasRatio = width / height;

    // SCENE
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xaaaaaa);

    // CAMERA
    camera = new THREE.PerspectiveCamera(45, canvasRatio, 1, 4000);
    camera.position.set(0, -300, 200); // Devant le plan
    camera.lookAt(0, 0, 0);

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    document.body.appendChild(renderer.domElement);

    /*Rotation de la caméra autour de la scene*/ 
    // CONTROLS
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.dampingFactor = 0.1;
    controls.update();

    // LIGHT
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));

    // create the plane
    createDeformedPlane();
}

function createDeformedPlane() {

    const size = 200;
    const segments = 200; // IMPORTANT pour avoir assez de vertex

    const geometry = new THREE.PlaneGeometry(size, size, segments, segments); //plan avec beaucoup de segments pour la déformation

    const material = new THREE.ShaderMaterial({

        wireframe: false,

        uniforms: {
            uStrength: { value: 0.002 }
        },

        vertexShader: `
            uniform float uStrength;

        /*Deformation via le shader*/
            void main() {
                vec3 tempPosition = position;
                float dist = length(tempPosition.xy);
                tempPosition.z = - uStrength * dist * dist;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(tempPosition, 1.0);
            }
        `,
        /*La couleur du plan*/
        fragmentShader: `
            void main() {
                gl_FragColor = vec4(0.435, 0.337, 0.243, 1.0); // #6f563e
            }
        `
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
}

function animate() {
    requestAnimationFrame(animate);
    controls.update(); // nécessaire pour la rotation fluide
    renderer.render(scene, camera);
}

init();
animate();

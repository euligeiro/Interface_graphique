"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TeapotGeometry } from './TeapotGeometry.js';

var camera, renderer, cameraControls, clock;
window.scene = new THREE.Scene();

var teapotSize = 400;
clock = new THREE.Clock();

// --- Shader anisotrope simple ---
function createBronzeAnisoMaterial() {
    return new THREE.ShaderMaterial({
        uniforms: {
            lightDir: { value: new THREE.Vector3(0.5, 0.8, 1.0).normalize() },
            viewDir: { value: new THREE.Vector3(0,0,1) },
            uKd: { value: 0.8 },
            uKs: { value: 0.4 },
            uShininess: { value: 50.0 },
            matColor: { value: new THREE.Color(0.75, 0.55, 0.35) } // bronze clair/patiné
        },
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vTangent;
            varying vec3 vPosition;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                vTangent = normalize(normalMatrix * vec3(1.0,0.0,0.0));
                vPosition = (modelViewMatrix * vec4(position,1.0)).xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
            }
        `,
        fragmentShader: `
            varying vec3 vNormal;
            varying vec3 vTangent;
            varying vec3 vPosition;
            uniform vec3 lightDir;
            uniform vec3 viewDir;
            uniform float uKd;
            uniform float uKs;
            uniform float uShininess;
            uniform vec3 matColor;

            void main() {
                vec3 N = normalize(vNormal);
                vec3 T = normalize(vTangent);
                vec3 L = normalize(lightDir);
                vec3 V = normalize(viewDir - vPosition);
                vec3 H = normalize(L + V);

                // Anisotropie simple via tangente
                float NdotH = max(dot(normalize(N + T*0.3), H), 0.0);

                float diffuse = max(dot(N,L), 0.0);
                float spec = pow(NdotH, uShininess);

                // Mélange pour effet métal chaud patiné
                vec3 color = matColor * diffuse * uKd + vec3(1.0,0.9,0.7) * spec * uKs;

                gl_FragColor = vec4(color,1.0);
            }
        `,
        side: THREE.DoubleSide
    });
}

function fillScene() {
    // Lumières
    window.scene.add(new THREE.AmbientLight(0x333333));
    let light1 = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light1.position.set(200,300,500);
    window.scene.add(light1);
    let light2 = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light2.position.set(-200,-100,-400);
    window.scene.add(light2);

    // Théière : seulement le couvercle
    const teapotGeometry = new TeapotGeometry(teapotSize, 8, false, true, false, false, true);
    teapotGeometry.computeVertexNormals();

    const material = createBronzeAnisoMaterial();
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
} catch(e) {
    const errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    document.getElementById('webGL').innerHTML = errorReport + e;
}

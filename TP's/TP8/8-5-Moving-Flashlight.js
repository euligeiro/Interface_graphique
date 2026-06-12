"use strict";
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TeapotGeometry } from './TeapotGeometry.js';

var camera, renderer, cameraControls, clock;
window.scene = new THREE.Scene();
clock = new THREE.Clock();

var teapotSize = 400;

// --- Shader “Moving Flashlight” ---
function createFlashlightMaterial() {
    return new THREE.ShaderMaterial({
        uniforms: {
            lightPos: { value: new THREE.Vector3(0, 500, 1000) }, // position du spot
            uFlashRadius: { value: 300.0 },
            viewDir: { value: new THREE.Vector3(0,0,1) },
            uKd: { value: 0.8 },
            uKs: { value: 0.4 },
            uShininess: { value: 50.0 },
            matColor: { value: new THREE.Color(0.75, 0.55, 0.35) } // bronze patiné
        },
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vPosition;
            void main() {
                vNormal = normalize(normalMatrix * normal);
                vPosition = (modelViewMatrix * vec4(position,1.0)).xyz;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
            }
        `,
        fragmentShader: `
            varying vec3 vNormal;
            varying vec3 vPosition;
            uniform vec3 lightPos;
            uniform float uFlashRadius;
            uniform float uKd;
            uniform float uKs;
            uniform float uShininess;
            uniform vec3 matColor;

            void main() {
                vec3 N = normalize(vNormal);

                // calcul de la distance du fragment au spot
                vec3 fragToLight = lightPos - vPosition;
                float dist = length(fragToLight.xy); // distance XY pour rayon circulaire
                if(dist > uFlashRadius) {
                    gl_FragColor = vec4(0.0,0.0,0.0,1.0); // hors cône : dans l'ombre
                    return;
                }

                vec3 L = normalize(fragToLight);
                float diffuse = max(dot(N,L),0.0);
                vec3 V = normalize(-vPosition); // caméra à l'origine
                vec3 H = normalize(L+V);
                float spec = pow(max(dot(N,H),0.0), uShininess);

                vec3 color = matColor * diffuse * uKd + vec3(1.0,0.9,0.7) * spec * uKs;
                gl_FragColor = vec4(color,1.0);
            }
        `,
        side: THREE.DoubleSide
    });
}

var teapot, flashlightPos = new THREE.Vector3(0,500,1000);

function fillScene() {
    // Ambiant très faible
    window.scene.add(new THREE.AmbientLight(0x111111));

    // Théière complète
    const teapotGeometry = new TeapotGeometry(teapotSize, 8, true, true, true, true, true);
    teapotGeometry.computeVertexNormals();

    const material = createFlashlightMaterial();
    teapot = new THREE.Mesh(teapotGeometry, material);
    window.scene.add(teapot);
}

function init() {
    const canvasWidth = 846;
    const canvasHeight = 494;

    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 100, 5000);
    camera.position.set(-800, 400, 1200);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000,1);

    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, 0, 0);

    // Bouger le spot avec la souris
    window.addEventListener("mousemove",(event)=>{
        let x = (event.clientX / window.innerWidth) * 2 - 1;
        let y = -(event.clientY / window.innerHeight) * 2 + 1;
        flashlightPos.x = x * 1000;
        flashlightPos.y = y * 600 + 200;
        teapot.material.uniforms.lightPos.value.copy(flashlightPos);
    });
}

function addToDOM() {
    const container = document.getElementById('webGL');
    const canvas = container.getElementsByTagName('canvas');
    if(canvas.length>0) container.removeChild(canvas[0]);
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
    document.getElementById('webGL').innerHTML = "Error:<br/>"+e;
}

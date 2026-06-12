"use strict";
/*global THREE, window, document, $*/
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';
import { TeapotGeometry } from './TeapotGeometry.js';

let camera, renderer, cameraControls, material;
let effectController;
const clock = new THREE.Clock();
const teapotSize = 400;

window.scene = new THREE.Scene();

//----------------------- Shader Material -----------------------
function createMaterial() {
    const material = new THREE.ShaderMaterial({
        uniforms: {
            uKd: { value: 0.7 },
            uGainAlpha: { value: 0.5 },
            uScale: { value: 1.0 },
            uMaterialColor: { value: new THREE.Color(0.61, 0.49, 0.37) }, // couleur initiale théière
            uDirLightColor: { value: new THREE.Color(1, 1, 1) },
            lightDir: { value: new THREE.Vector3(0.5, 0.8, 1.0).normalize() }
        },
        vertexShader: `
            varying vec3 vNormal;
            varying vec3 vModelPosition;

            void main() {
                vNormal = normalize(normalMatrix * normal);
                vModelPosition = position;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
            }
        `,
        fragmentShader: `
            varying vec3 vNormal;
            varying vec3 vModelPosition;

            uniform float uKd;
            uniform float uGainAlpha;
            uniform float uScale;
            uniform vec3 uMaterialColor;
            uniform vec3 uDirLightColor;
            uniform vec3 lightDir;

            void main() {
                // -----------------------
                // Calcul diffuse classique
                // -----------------------
                float diffuse = max(dot(normalize(vNormal), normalize(lightDir)), 0.0);

                // -----------------------
                // Atténuation simple
                // -----------------------
                float attenuation = 1.0 / (1.0 + 0.0005 * length(vModelPosition));

                // -----------------------
                // Rayures circulaires horizontales
                // On utilise la distance au centre XY pour créer des anneaux
                // -----------------------
                float radius = length(vModelPosition.xz); 
                float stripes = fract(radius * uScale); // uScale = nombre de rayures / rayon
                float mask = step(0.5, stripes);       // rayures noires/pleines

                // -----------------------
                // Réponse à la consigne pour debug
                // Rouge = diffuse * mask
                // Vert = uGainAlpha
                // Bleu = attenuation
                // -----------------------
                gl_FragColor = vec4(
                    diffuse * mask * uKd,       // canal rouge
                    uGainAlpha,                 // canal vert
                    attenuation,                // canal bleu
                    1.0                         // alpha
                );
            }
        `
    });
    return material;
}

//----------------------- GUI -----------------------
function setupGui() {
    effectController = {
        kd: 0.7,
        scale: 0.02,       // fréquence des rayures
        uGainAlpha: 0.5,
        matColor: [157, 126, 95],
        lightColor: [255, 255, 255],
        lightX: 1, lightY: 0.14, lightZ: 1
    };

    const gui = new dat.GUI();

    const f1 = gui.addFolder("Material control");
    f1.add(effectController, "kd", 0.0, 2.0, 0.01).name("kd");
    f1.add(effectController, "scale", 0.001, 0.1, 0.001).name("Scale");
    f1.add(effectController, "uGainAlpha", 0.0, 1.0, 0.01).name("Gain Alpha");

    const f2 = gui.addFolder("Material color");
    f2.addColor(effectController, "matColor").name("Color");

    const f3 = gui.addFolder("Light color");
    f3.addColor(effectController, "lightColor").name("Light Color");

    const f4 = gui.addFolder("Light direction");
    f4.add(effectController, "lightX", -1.0, 1.0, 0.01);
    f4.add(effectController, "lightY", -1.0, 1.0, 0.01);
    f4.add(effectController, "lightZ", -1.0, 1.0, 0.01);
}

//----------------------- Scene -----------------------
function fillScene() {
    window.scene.add(new THREE.AmbientLight(0x333333));
    let light = new THREE.DirectionalLight(0xFFFFFF, 0.9);
    light.position.set(200, 300, 500);
    window.scene.add(light);
    light = new THREE.DirectionalLight(0xFFFFFF, 0.7);
    light.position.set(-200, -100, -400);
    window.scene.add(light);

    material = createMaterial();
    const teapot = new THREE.Mesh(
        new TeapotGeometry(teapotSize, 8, true, true, true, true, true),
        material
    );
    window.scene.add(teapot);
}

//----------------------- Initialisation -----------------------
function init() {
    const canvasWidth = 846, canvasHeight = 494;
    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 100, 20000);
    camera.position.set(-222, 494, 1746);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xAAAAAA, 1.0);

    cameraControls = new OrbitControls(camera, renderer.domElement);
    cameraControls.target.set(0, -160, 0);
}

//----------------------- DOM -----------------------
function addToDOM() {
    const container = document.getElementById('webGL');
    const canvas = container.getElementsByTagName('canvas');
    if (canvas.length > 0) container.removeChild(canvas[0]);
    container.appendChild(renderer.domElement);
}

//----------------------- Animate -----------------------
function animate() {
    requestAnimationFrame(animate);
    render();
}

function render() {
    const delta = clock.getDelta();
    cameraControls.update(delta);

    // Mise à jour des uniformes
    material.uniforms.uKd.value = effectController.kd;
    material.uniforms.uScale.value = effectController.scale;
    material.uniforms.uGainAlpha.value = effectController.uGainAlpha;

    material.uniforms.uMaterialColor.value.setRGB(
        effectController.matColor[0]/255,
        effectController.matColor[1]/255,
        effectController.matColor[2]/255
    );

    material.uniforms.uDirLightColor.value.setRGB(
        effectController.lightColor[0]/255,
        effectController.lightColor[1]/255,
        effectController.lightColor[2]/255
    );

    material.uniforms.lightDir.value.set(
        effectController.lightX,
        effectController.lightY,
        effectController.lightZ
    ).normalize();

    renderer.render(window.scene, camera);
}

//----------------------- Main -----------------------
try {
    init();
    fillScene();
    addToDOM();
    setupGui();
    animate();
} catch(e) {
    $('#webGL').append("Your program encountered an unrecoverable error:<br/><br/>" + e);
}

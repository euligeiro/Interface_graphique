"use strict";

/*global THREE, document, window*/

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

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
    camera.position.set(0, -300, 200);
    camera.lookAt(0, 0, 0);

    // RENDERER
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    document.body.appendChild(renderer.domElement);

    // CONTROLS
    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.dampingFactor = 0.1;
    controls.update();

    // LIGHT
    scene.add(new THREE.AmbientLight(0xffffff, 0.3));

    // create the plane
    createDeformedPlane();
}

function createDeformedPlane() {

    const size = 200;
    const segments = 200;

    const geometry = new THREE.PlaneGeometry(size, size, segments, segments);

    const material = new THREE.ShaderMaterial({

        wireframe: false,

        uniforms: {
            uStrength: { value: 0.005 },
            lightDirection: { value: new THREE.Vector3(-1.0, 0.5, 1.0).normalize() },
            viewDirection: { value: new THREE.Vector3(0, 1, -0.5).normalize() }
        },

        vertexShader: `
            uniform float uStrength;
            
            varying vec3 vNormal;
            varying vec3 vTangent;
            varying vec3 vBitangent;
            varying vec3 vPosition;

            void main() {
                vec3 tempPosition = position;
                float dist = length(tempPosition.xy);
                tempPosition.z = - uStrength * dist * dist;
                
                // Calcul de la normale par dérivées partielles
                vec3 dPdx = vec3(1.0, 0.0, -2.0 * uStrength * tempPosition.x);
                vec3 dPdy = vec3(0.0, 1.0, -2.0 * uStrength * tempPosition.y);
                vec3 normal = normalize(cross(dPdx, dPdy));
                
                // Tangent et bitangent pour l'anisotropie
                vec3 tangent = normalize(dPdx);
                vec3 bitangent = normalize(dPdy);
                
                vNormal = normalize(normalMatrix * normal);
                vTangent = normalize(normalMatrix * tangent);
                vBitangent = normalize(normalMatrix * bitangent);
                vPosition = tempPosition;
                
                gl_Position = projectionMatrix * modelViewMatrix * vec4(tempPosition, 1.0);
            }
        `,
        
        fragmentShader: `
            uniform vec3 lightDirection;
            uniform vec3 viewDirection;
            
            varying vec3 vNormal;
            varying vec3 vTangent;
            varying vec3 vBitangent;
            varying vec3 vPosition;

            void main() {
                vec3 N = normalize(vNormal);
                vec3 T = normalize(vTangent);
                vec3 B = normalize(vBitangent);
                vec3 L = normalize(lightDirection);
                vec3 V = normalize(viewDirection);
                vec3 H = normalize(L + V);
                
                // === DIFFUSE (Lambert teinté) ===
                float NdotL = max(dot(N, L), 0.0);
                
                // Couleur de base
                vec3 baseColor = vec3(0.435, 0.345, 0.243);
                vec3 darkColor = vec3(0.5, 0.35, 0.25); // Brun plus profond pour les zones sombres
                
                // Transition douce entre ombre et lumière
                vec3 diffuseColor = mix(darkColor, baseColor, NdotL);
                vec3 diffuse = diffuseColor * (0.5 + 0.5 * NdotL); // au lieu de (0.6 + 0.4 * NdotL)                
                // === SPECULAR ANISOTROPE (type velours/satin) ===
                // Paramètres pour une réflexion douce et étalée
                float roughnessX = 0.4; // Rugosité élevée
                float roughnessY = 0.6; // Plus élevée dans une direction = étirement
                
                float HdotT = dot(H, T);
                float HdotB = dot(H, B);
                float NdotH = max(dot(N, H), 0.001);
                
                // Ward BRDF anisotrope
                float exponent = -2.0 * (
                    (HdotT * HdotT) / (roughnessX * roughnessX) +
                    (HdotB * HdotB) / (roughnessY * roughnessY)
                ) / (1.0 + NdotH);
                
                float specularTerm = exp(exponent);
                
                // Atténuation pour une tache large et douce
                vec3 specular = baseColor * specularTerm * 0.999 * NdotL; // 0.5 au lieu de 0.3                
                // === AMBIENT ===
                vec3 ambient = darkColor * 0.3;
                
                // === COULEUR FINALE ===
                // Transition très progressive
                vec3 finalColor = ambient + diffuse + specular;
                
                gl_FragColor = vec4(finalColor, 1.0);
            }
        `
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

init();
animate();
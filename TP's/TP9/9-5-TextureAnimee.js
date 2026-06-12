"use strict";
/* global window, document, Partykals */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

let renderer, camera, controls, clock;
window.scene = new THREE.Scene();

const videofiles = [
    'textures/fire.mp4',
    'textures/jukebox.mp4',
    'textures/saturdayNightFever.mp4',
    'textures/window.mp4',
    'textures/window2.mp4'
];
const width  = [480, 508, 500, 278, 400];
const height = [360, 694, 272, 402, 320];

let fireSystems = [];

function createVideoTexture(src, w, h) {
    const video = document.createElement('video');
    video.src = src;
    video.loop = true;
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.width = w;
    video.height = h;
    video.style.display = "none";
    document.body.appendChild(video);

    video.play().catch(() => {});

    const tex = new THREE.VideoTexture(video);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function addFire(position, scale = 1) {

    const options = {
        container: window.scene,

        particles: {
            startAlpha: 1,
            endAlpha: 0,
            ttl: { min: 0.5, max: 1.2 },
            startSize: 0.4 * scale,
            endSize: 1.2 * scale,
            velocity: new Partykals.Randomizers.SphereRandomizer(0.5 * scale),
            velocityBonus: new THREE.Vector3(0, 3 * scale, 0),
            startColor: new THREE.Color(1, 0.4, 0),
            endColor: new THREE.Color(1, 1, 0),
            blending: "additive",
        },

        system: {
            particlesCount: 300,
            scale: 1,
            emitters: new Partykals.Emitter({
                onInterval: new Partykals.Randomizers.MinMaxRandomizer(2, 5),
                interval: new Partykals.Randomizers.MinMaxRandomizer(0.02, 0.05),
            }),
            speed: 1,
            worldPosition: true,
        }
    };

    const sys = new Partykals.ParticlesSystem(options);
    sys.particleSystem.position.set(position.x, position.y, position.z);

    fireSystems.push(sys);
}

function fillScene() {

    scene.background = new THREE.Color(0x000000);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));
    const dir = new THREE.DirectionalLight(0xffffff, 0.7);
    dir.position.set(30, 40, 20);
    scene.add(dir);

    const roomSize = 30;
    const loader = new THREE.TextureLoader();
    const woodTex = loader.load('textures/wood.jpg');
    woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(2, 2);
    const woodMat = new THREE.MeshPhongMaterial({ map: woodTex });

    const planeGeom = new THREE.PlaneGeometry(roomSize, roomSize);

    const floor = new THREE.Mesh(planeGeom, woodMat);
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(planeGeom, woodMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = roomSize;
    scene.add(ceiling);

    const back = new THREE.Mesh(planeGeom, woodMat);
    back.position.set(0, roomSize / 2, -roomSize / 2);
    scene.add(back);

    const right = new THREE.Mesh(planeGeom, woodMat);
    right.rotation.y = -Math.PI / 2;
    right.position.set(roomSize / 2, roomSize / 2, 0);
    scene.add(right);

    const left = new THREE.Mesh(planeGeom, woodMat);
    left.rotation.y = Math.PI / 2;
    left.position.set(-roomSize / 2, roomSize / 2, 0);
    scene.add(left);

    for (let i = 0; i < videofiles.length; i++) {

        const tex = createVideoTexture(videofiles[i], width[i], height[i]);
        const matVideo = new THREE.MeshBasicMaterial({
            map: tex,
            side: THREE.FrontSide,
            toneMapped: false
        });

        const aspect = height[i] / width[i];
        let mesh;

        if (i === 0) {

            const fireBox = new THREE.Mesh(
                new THREE.BoxGeometry(8, 10, 2),
                woodMat
            );
            fireBox.position.set(-2, 5, -roomSize / 2 + 1);
            scene.add(fireBox);

            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(7, 7 * aspect),
                matVideo
            );
            mesh.position.set(-2, 5, -roomSize / 2 + 2.01);
            scene.add(mesh);

            addFire({ x: -2, y: 1.5, z: -roomSize / 2 + 2.2 }, 1);

        } else if (i === 1) {

            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(10, 10 * aspect),
                matVideo
            );
            mesh.position.set(8, 8, -roomSize / 2 + 0.05);
            scene.add(mesh);

            addFire({ x: 8, y: 1, z: -roomSize / 2 + 1.5 }, 0.7);

        } else if (i === 2) {

            const topBox = new THREE.Mesh(
                new THREE.BoxGeometry(6, 3, 2),
                woodMat
            );
            topBox.position.set(-2, 10.5, -roomSize / 2 + 1);
            scene.add(topBox);

            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(5.5, 5.5 * aspect),
                matVideo
            );
            mesh.position.set(-2, 10.5, -roomSize / 2 + 2.01);
            scene.add(mesh);

            addFire({ x: -2, y: 9.5, z: -roomSize / 2 + 2.2 }, 0.6);

        } else if (i === 3) {

            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(7, 7 * aspect),
                matVideo
            );
            mesh.position.set(-roomSize / 2 + 0.05, 9, -8);
            mesh.rotation.y = Math.PI / 2;
            scene.add(mesh);

        } else if (i === 4) {

            mesh = new THREE.Mesh(
                new THREE.PlaneGeometry(8, 8 * aspect),
                matVideo
            );
            mesh.position.set(8, 20, -roomSize / 2 + 0.05);
            scene.add(mesh);
        }
    }
}

function init() {

    const canvasWidth = 846;
    const canvasHeight = 494;

    clock = new THREE.Clock();

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000, 1);

    camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 0.1, 500);
    camera.position.set(25, 18, 40);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 10, -5);
    controls.update();

    const container = document.getElementById('webGL');
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    fillScene();
}

function animate() {

    requestAnimationFrame(animate);

    const delta = clock.getDelta();

    for (let i = 0; i < fireSystems.length; i++) {
        fireSystems[i].update(delta);
    }

    controls.update(delta);
    renderer.render(scene, camera);
}

try {
    init();
    animate();
} catch (e) {
    const errorReport = "Erro ao desenhar a cena:<br/><br/>";
    document.getElementById('webGL').innerHTML += errorReport + e;
}

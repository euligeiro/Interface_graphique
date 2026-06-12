"use strict"; // good practice - see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Strict_mode
////////////////////////////////////////////////////////////////////////////////
/*global THREE, window, document, $*/
//import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';
import Stats from 'three/addons/libs/stats.module.js';
var stats;


// global scale
var globalScale = 400;

let renderer, camera, controls, clock;
window.scene = new THREE.Scene();


const videofiles = [
    'textures/fire.mp4',
    'textures/jukebox.mp4',
    'textures/saturdayNightFever.mp4',
    'textures/window.mp4',
    'textures/window2.mp4'
];
const width = [480, 508, 500, 278, 400];
const height = [360, 694, 272, 402, 320];

function createVideoTexture(src, w, h) {
    const video = document.createElement('video');
    video.src = src;
    video.loop = true;
    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.width = w;
    video.height = h;
    video.style.display = 'none';
    document.body.appendChild(video);

    video.play().catch(() => { });

    const tex = new THREE.VideoTexture(video);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
}

function addFire(position, scale = 1) {

    const options = {
        container: window.scene,

        particles: {
            startAlpha: 1,
            endAlpha: 0,
            startSize: 3.5,
            endSize: 35,
            ttl: 5,
            velocity: new Partykals.Randomizers.SphereRandomizer(5),
            velocityBonus: new THREE.Vector3(0, 25, 0),
            colorize: true,
            startColor: new Partykals.Randomizers.ColorsRandomizer(new THREE.Color(0.5, 0.2, 0), new THREE.Color(1, 0.5, 0)),
            endColor: new THREE.Color(0, 0, 0),
            blending: "additive",
            worldPosition: true,
        },
        system: {
            particlesCount: 1000,
            scale: globalScale,
            emitters: new Partykals.Emitter({
                onInterval: new Partykals.Randomizers.MinMaxRandomizer(0, 5),
                interval: new Partykals.Randomizers.MinMaxRandomizer(0, 0.25),
            }),
            depthWrite: false,
            speed: 1,
            onUpdate: (system) => {
                system.startX = system.startX || system.particleSystem.position.x;
                system.particleSystem.position.x = system.startX + Math.sin(system.age * 2) * 5;
                system.particleSystem.position.z = -Math.sin(system.age * 2) * 5;
            }
        

        //const sys = new Partykals.ParticlesSystem(options);
        //sys.particleSystem.position.set(position.x, position.y, position.z);

        //fireSystems.push(sys);
    }

    function fillScene() {
        scene.background = new THREE.Color(0x000000);

        // luzes
        scene.add(new THREE.AmbientLight(0xffffff, 0.6));
        const dir = new THREE.DirectionalLight(0xffffff, 0.7);
        dir.position.set(30, 40, 20);
        scene.add(dir);

        // sala de madeira
        const roomSize = 30;
        const loader = new THREE.TextureLoader();
        const woodTex = loader.load('textures/wood.jpg');
        woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
        woodTex.repeat.set(2, 2);
        const woodMat = new THREE.MeshPhongMaterial({ map: woodTex });

        const planeGeom = new THREE.PlaneGeometry(roomSize, roomSize);

        // chão
        const floor = new THREE.Mesh(planeGeom, woodMat);
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = 0;
        scene.add(floor);

        // tecto
        const ceiling = new THREE.Mesh(planeGeom, woodMat);
        ceiling.rotation.x = Math.PI / 2;
        ceiling.position.y = roomSize;
        scene.add(ceiling);

        // parede fundo
        const back = new THREE.Mesh(planeGeom, woodMat);
        back.position.set(0, roomSize / 2, -roomSize / 2);
        scene.add(back);

        // parede direita
        const right = new THREE.Mesh(planeGeom, woodMat);
        right.rotation.y = -Math.PI / 2;
        right.position.set(roomSize / 2, roomSize / 2, 0);
        scene.add(right);

        // parede esquerda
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
                // 1) Lareira: caixa de madeira + vídeo de fogo
                const fireBox = new THREE.Mesh(
                    new THREE.BoxGeometry(8, 10, 2),
                    woodMat
                );
                fireBox.position.set(-2, 5, -roomSize / 2 + 1.0);
                scene.add(fireBox);

                mesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(7, 7 * aspect),
                    matVideo
                );
                mesh.position.set(-2, 5, -roomSize / 2 + 2.01);
                scene.add(mesh);

            } else if (i === 1) {

                // 3) Jukebox grande na parede do fundo à direita
                mesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(10, 10 * aspect),
                    matVideo
                );
                mesh.position.set(8, 8, -roomSize / 2 + 0.05);
                scene.add(mesh);
                addFire({ x: -2, y: 1.5, z: -roomSize / 2 + 2.2 }, 1);

            } else if (i === 2) {
                // 2) Pequena caixa em cima da lareira com vídeo
                const topBox = new THREE.Mesh(
                    new THREE.BoxGeometry(6, 3, 2),
                    woodMat
                );
                topBox.position.set(-2, 10.5, -roomSize / 2 + 1.0);
                scene.add(topBox);

                mesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(5.5, 5.5 * aspect),
                    matVideo
                );
                mesh.position.set(-2, 10.5, -roomSize / 2 + 2.01);
                scene.add(mesh);
                addFire({ x: -2, y: 9.5, z: -roomSize / 2 + 2.2 }, 0.6);

            } else if (i === 3) {
                // 4) Janela de baixo na parede esquerda
                mesh = new THREE.Mesh(
                    new THREE.PlaneGeometry(7, 7 * aspect),
                    matVideo
                );
                mesh.position.set(-roomSize / 2 + 0.05, 9, -8);
                mesh.rotation.y = Math.PI / 2;
                scene.add(mesh);

            } else if (i === 4) {
                // 5) Janela de cima na parede do fundo (mais alta)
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
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x000000, 1);

        camera = new THREE.PerspectiveCamera(45, canvasWidth / canvasHeight, 0.1, 500);
        camera.position.set(25, 18, 40);

        controls = new OrbitControls(camera, renderer.domElement);
        controls.target.set(0, 10, -5);
        controls.update();

        const container = document.getElementById('webGL');
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        fillScene();
    }

    function animate() {
        requestAnimationFrame(animate);
        const delta = clock.getDelta();
        controls.update(delta);
        renderer.render(scene, camera);
    }

    try {
        init();
        animate();
    } catch (e) {
        const errorReport = "Erro ao desenhar a cena:<br/><br/>";
        const webgl = document.getElementById('webGL');
        if (webgl) {
            webgl.innerHTML += errorReport + e;
        } else {
            console.error(errorReport, e);
        }
    }

"use strict";

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


let scene, camera, renderer, controls;
let rotationMatrix = new THREE.Matrix4();


init();
animate();

function init() {

	
	scene = new THREE.Scene();
	scene.background = new THREE.Color(0x00008b);
	scene.fog = new THREE.Fog(0x0a1a2a, 200, 4000);

	camera = new THREE.PerspectiveCamera(
		45,
		window.innerWidth / window.innerHeight,
		1,
		10000
	);
	camera.position.set(0, 200, 800);

	
	renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setSize(window.innerWidth, window.innerHeight);
	document.body.appendChild(renderer.domElement);

	
	controls = new OrbitControls(camera, renderer.domElement);


	const textureLoader = new THREE.TextureLoader();
	const snowTexture = textureLoader.load("textures/snowflake.png");

	const material = new THREE.SpriteMaterial({
		map: snowTexture,
		transparent: true,
		opacity: 0.9
	});

	const particleCount = 2000;

	for (let i = 0; i < particleCount; i++) {

		const sprite = new THREE.Sprite(material);

		sprite.position.set(
			THREE.MathUtils.randFloat(-1000, 1000),
			THREE.MathUtils.randFloat(-200, 800),
			THREE.MathUtils.randFloat(-1000, 1000)
		);

		const scale = THREE.MathUtils.randFloat(10, 30);
		sprite.scale.set(scale, scale, 1);

		scene.add(sprite);
	}

	window.addEventListener('resize', onWindowResize);
}


function animate() {
	requestAnimationFrame(animate);

	const time = Date.now() * 0.00000000000001;


	rotationMatrix.makeRotationY(time);

	for (let i = 0; i < scene.children.length; i++) {

		var object = scene.children[i];

		if (object instanceof THREE.Sprite) {

			object.position.applyMatrix4(rotationMatrix);

			object.position.y -= 0.00001;

			if (object.position.y < -200) {
				object.position.y = 0.00000001;
			}
		}
	}

	controls.update();
	renderer.render(scene, camera);
}

function onWindowResize() {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
}

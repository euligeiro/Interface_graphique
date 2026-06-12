"use strict";

import * as THREE from 'three';

let scene, camera, renderer;

init();
animate();

function init() {

	scene = new THREE.Scene();


	scene.background = new THREE.Color(0x00bfff);

	scene.fog = new THREE.Fog(0x00bfff, -100, 3000);

	camera = new THREE.PerspectiveCamera(
		45,
		window.innerWidth / window.innerHeight,
		1,
		10000
	);
	camera.position.z = 500;


	renderer = new THREE.WebGLRenderer({ antialias: true });
	renderer.setSize(window.innerWidth, window.innerHeight);
	document.body.appendChild(renderer.domElement);

	const textureLoader = new THREE.TextureLoader();
	const cloudTexture = textureLoader.load("textures/nuage.png");

	
	const particleCount = 8000;
	const geometry = new THREE.BufferGeometry();
	const positions = [];

	for (let i = 0; i < particleCount; i++) {

		const x = THREE.MathUtils.randFloat(-500, 500);
		const y = THREE.MathUtils.randFloat(-50, 150);
		const z = THREE.MathUtils.randFloat(0, 8000);
		//z.rotation= THREE.MathUtils.randFloat(0, 180);

		positions.push(x, y, z);
	}

	geometry.setAttribute(
		'position',
		new THREE.Float32BufferAttribute(positions, 3)
	);

	
	const material = new THREE.PointsMaterial({
		size: 200,
		map: cloudTexture,
		transparent: true,
		opacity: 0.6,
		depthWrite: false
	});

	
	const fogParticles = new THREE.Points(geometry, material);
	scene.add(fogParticles);

	window.addEventListener('resize', onWindowResize);
}


function animate() {
	requestAnimationFrame(animate);

	
	camera.position.z -= 2;

	renderer.render(scene, camera);
}


function onWindowResize() {
	camera.aspect = window.innerWidth / window.innerHeight;
	camera.updateProjectionMatrix();
	renderer.setSize(window.innerWidth, window.innerHeight);
}

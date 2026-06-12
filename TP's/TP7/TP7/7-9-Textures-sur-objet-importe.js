import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { MTLLoader } from 'three/addons/loaders/MTLLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';


const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 5;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);


const ambientLight = new THREE.AmbientLight(0xffffff, 5);
scene.add(ambientLight);
const pointLight = new THREE.DirectionalLight(0xffffff, 5);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

const mtlLoader = new MTLLoader();
mtlLoader.setPath('greek_vase2/');

mtlLoader.load('greek_vase2.mtl', function (materials) {
    materials.preload();

    const objLoader = new OBJLoader();
    objLoader.setMaterials(materials);
    objLoader.setPath('greek_vase2/');

    objLoader.load('greek_vase2.obj', function (object) {

        const textureLoader = new THREE.TextureLoader();
        const normalMap = textureLoader.load('greek_vase2/vt2_specular.png');

        object.traverse(function (child) {
            if (child instanceof THREE.Mesh) {
                child.geometry.computeVertexNormals();
                child.material.normalMap = normalMap;
                child.material.shininess = 10;
            }
        });

        scene.add(object);


        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        object.position.sub(center);
    });
});


const controls = new OrbitControls(camera, renderer.domElement);

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
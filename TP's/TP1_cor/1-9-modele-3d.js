"use strict";
////////////////////////////////////////////////////////////////////////////////
// Exercice 1-9: Chargement d'un modèle 3D
// 1. Charger un fichier OBJ
// 2. Ajouter caméra, contrôles, lumières
// 3. Ajouter un bouton pour changer la couleur ambiante
////////////////////////////////////////////////////////////////////////////////
/*global THREE, document*/

import * as THREE from 'three';
import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

var camera, scene, renderer;
var ambientLight;
var currentColor = 0xFFFFFF;

function init() {
    // Créer la scène
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xFFFFFF);
    
    // Caméra
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(5, 5, 5);
    
    // Rendu
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.getElementById('webGL').appendChild(renderer.domElement);
    
    // Contrôles
    var controls = new OrbitControls(camera, renderer.domElement);
    
    // Éclairage
    ambientLight = new THREE.AmbientLight(currentColor, 0.5);
    scene.add(ambientLight);
    
    var directionalLight = new THREE.DirectionalLight(0xFFFFFF, 1);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);
    
    // Ajouter un cube de référence
    var cubeGeometry = new THREE.BoxGeometry(1, 1, 1);
    var cubeMaterial = new THREE.MeshBasicMaterial({ color: 0x00ff00, wireframe: true });
    var cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
    cube.position.set(0, 0.5, 0);
    scene.add(cube);
    
    // Charger le modèle OBJ
    var loader = new OBJLoader();
    
    // NOTE: Vous devez télécharger un fichier OBJ et le placer dans le même répertoire
    // Exemple: suzanne.obj (modèle de singe de Blender)
    loader.load(
        'suzanne.obj',  // Remplacez par le nom de votre fichier OBJ
        function (object) {
            // Ajuster a escala e posição
            object.scale.set(0.5, 0.5, 0.5);
            object.position.y = 2;
            scene.add(object);
            
            console.log('Modèle OBJ chargé avec succès');
        },
        function (xhr) {
            console.log((xhr.loaded / xhr.total * 100) + '% chargé');
        },
        function (error) {
            console.error('Erreur de chargement du modèle:', error);
            // Si le modèle n'est pas trouvé, ajouter une sphère à la place
            var sphereGeometry = new THREE.SphereGeometry(1, 32, 16);
            var sphereMaterial = new THREE.MeshLambertMaterial({ color: 0xff0000 });
            var sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
            sphere.position.set(0, 2, 0);
            scene.add(sphere);
        }
    );
    
    // Bouton pour changer la couleur ambiante
    document.getElementById('changeColor').addEventListener('click', function() {
        // Changer pour une couleur rouge
        currentColor = (currentColor === 0xFFFFFF) ? 0xFF0000 : 0xFFFFFF;
        
        // Retirer l'ancienne lumière ambiante
        scene.remove(ambientLight);
        
        // Ajouter la nouvelle lumière ambiante
        ambientLight = new THREE.AmbientLight(currentColor, 0.5);
        scene.add(ambientLight);
    });
    
    // Redimensionnement de la fenêtre
    window.addEventListener('resize', onWindowResize, false);
}

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

// Démarrer l'application
try {
    init();
    animate();
} catch(e) {
    console.error('Erreur:', e);
    document.getElementById('webGL').innerHTML = 
        '<p style="color:red">Erreur: ' + e.message + '</p>';
}
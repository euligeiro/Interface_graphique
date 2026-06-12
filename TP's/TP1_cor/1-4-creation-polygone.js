"use strict";
////////////////////////////////////////////////////////////////////////////////
// Polygon Creation Exercise
// Your task is to complete the function PolygonGeometry(sides)
// which takes 1 argument:
//   sides - how many edges the polygon has.
// Return the mesh that defines the minimum number of triangles necessary
// to draw the polygon.
// Radius of the polygon is 1. Center of the polygon is at 0, 0.
////////////////////////////////////////////////////////////////////////////////
/*global THREE, Coordinates, $, document*/

import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {dat} from './lib/dat.gui.min.js';

var camera, renderer;
var windowScale;

window.scene = new THREE.Scene();
import {Coordinates} from './lib/Coordinates.js';

function PolygonGeometry(sides) {
    var geo = new THREE.BufferGeometry();

    // generate vertices
    var vertices = [];
    for (var pt = 0; pt < sides; pt++) {
        // Add 90 degrees so we start at +Y axis, rotate counterclockwise around
        var angle = (Math.PI / 2) + (pt / sides) * 2 * Math.PI;

        var x = Math.cos(angle);
        var y = Math.sin(angle);

        // Save the vertex location
        vertices.push(new THREE.Vector3(x, y, 0));
    }

    // Create faces (triangles from center to each edge)
    var faces = [];
    
    // Para um polígono de n lados, precisamos de n-2 triângulos
    // Todos os triângulos compartilham o vértice central (0,0,0)
    var centerIndex = vertices.length; // Índice para o centro
    vertices.push(new THREE.Vector3(0, 0, 0)); // Adiciona o centro
    
    // Criar array de vértices para BufferGeometry
    var vertexArray = [];
    
    // Para cada triângulo (vértice i, vértice i+1, centro)
    for (var i = 0; i < sides; i++) {
        var next = (i + 1) % sides;
        
        // Triângulo: vértice i -> vértice next -> centro
        vertexArray.push(vertices[i].x, vertices[i].y, vertices[i].z);
        vertexArray.push(vertices[next].x, vertices[next].y, vertices[next].z);
        vertexArray.push(vertices[centerIndex].x, vertices[centerIndex].y, vertices[centerIndex].z);
    }
    
    const fv = new Float32Array(vertexArray);
    geo.setAttribute('position', new THREE.BufferAttribute(fv, 3));
    
    // Return the geometry object
    return geo;
}

function init() {
    // Setting up some parameters
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    // Camera: Y up, X right, Z up
    windowScale = 4;
    var windowWidth = windowScale * canvasRatio;
    var windowHeight = windowScale;

    camera = new THREE.OrthographicCamera(windowWidth / -2, windowWidth / 2, windowHeight / 2, windowHeight / -2, 0, 40);

    var focus = new THREE.Vector3(0, 1, 0);
    camera.position.x = focus.x;
    camera.position.y = focus.y;
    camera.position.z = 10;
    camera.lookAt(focus);

    renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true});
    renderer.gammaInput = true;
    renderer.gammaOutput = true;
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xFFFFFF, 1.0);
}

function showGrids() {
    // Background grid and axes. Grid step size is 1, axes cross at 0, 0
    Coordinates.drawGrid({size:100, scale:1, orientation:"z"});
    Coordinates.drawAxes({axisLength:4, axisOrientation:"x", axisRadius:0.02});
    Coordinates.drawAxes({axisLength:3, axisOrientation:"y", axisRadius:0.02});
}

function addToDOM() {
    var container = document.getElementById('webGL');
    var canvas = container.getElementsByTagName('canvas');
    if (canvas.length > 0) {
        container.removeChild(canvas[0]);
    }
    container.appendChild(renderer.domElement);
}

function render() {
    renderer.render(window.scene, camera);
}

// Main body of the script
try {
    init();
    showGrids();
    var geo = PolygonGeometry(5);
    var material = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.FrontSide });
    var mesh = new THREE.Mesh(geo, material);
    window.scene.add(mesh);
    addToDOM();
    render();
} catch(e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    var container = document.getElementById('container');
    if (container) {
        container.innerHTML = errorReport + e;
    }
}
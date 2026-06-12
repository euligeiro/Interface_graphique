"use strict";
////////////////////////////////////////////////////////////////////////////////
// Polygon with Position Exercise
// Your task is to complete the function PolygonGeometry(sides, location)
// which takes 2 arguments:
//   sides - how many edges the polygon has
//   location - position of the polygon center as THREE.Vector3
// Return the mesh that defines the minimum number of triangles necessary
// to draw the polygon.
// Radius of the polygon is 1.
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

function PolygonGeometry(sides, location) {
    var geo = new THREE.BufferGeometry();

    // generate vertices
    var vertices = [];
    for (var pt = 0; pt < sides; pt++) {
        // Add 90 degrees so we start at +Y axis, rotate counterclockwise around
        var angle = (Math.PI / 2) + (pt / sides) * 2 * Math.PI;

        var x = Math.cos(angle);
        var y = Math.sin(angle);

        // Save the vertex location with offset for position
        vertices.push(new THREE.Vector3(x + location.x, y + location.y, location.z));
    }

    // Create faces (triangles from center to each edge)
    var vertexArray = [];
    
    // Adicionar o centro com offset de posição
    var center = new THREE.Vector3(location.x, location.y, location.z);
    
    // Para cada triângulo (vértice i, vértice i+1, centro)
    for (var i = 0; i < sides; i++) {
        var next = (i + 1) % sides;
        
        // Triângulo: vértice i -> vértice next -> centro
        vertexArray.push(vertices[i].x, vertices[i].y, vertices[i].z);
        vertexArray.push(vertices[next].x, vertices[next].y, vertices[next].z);
        vertexArray.push(center.x, center.y, center.z);
    }
    
    const fv = new Float32Array(vertexArray);
    geo.setAttribute('position', new THREE.BufferAttribute(fv, 3));
    
    return geo;
}

function init() {
    // Setting up some parameters
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    // Camera: Y up, X right, Z up
    windowScale = 6;
    var windowWidth = windowScale * canvasRatio;
    var windowHeight = windowScale;

    camera = new THREE.OrthographicCamera(windowWidth / -2, windowWidth / 2, windowHeight / 2, windowHeight / -2, 0, 40);

    var focus = new THREE.Vector3(0, 0, 0);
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
    Coordinates.drawAxes({axisLength:11, axisOrientation:"x", axisRadius:0.04});
    Coordinates.drawAxes({axisLength:11, axisOrientation:"y", axisRadius:0.04});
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
    
    // Créer plusieurs polygones à différentes positions
    var positions = [
        new THREE.Vector3(-3, 0, 0),
        new THREE.Vector3(3, 0, 0),
        new THREE.Vector3(0, 3, 0),
        new THREE.Vector3(0, -3, 0)
    ];
    
    var colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00];
    var sides = [5, 6, 7, 8];
    
    for (var i = 0; i < positions.length; i++) {
        var geo = PolygonGeometry(sides[i], positions[i]);
        var material = new THREE.MeshBasicMaterial({ 
            color: colors[i], 
            side: THREE.FrontSide 
        });
        var mesh = new THREE.Mesh(geo, material);
        window.scene.add(mesh);
    }
    
    addToDOM();
    render();
} catch(e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    var container = document.getElementById('container');
    if (container) {
        container.innerHTML = errorReport + e;
    }
}
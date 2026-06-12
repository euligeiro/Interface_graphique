"use strict";
////////////////////////////////////////////////////////////////////////////////
// Polygon with Position and Radius Exercise
// Your task is to complete the function PolygonGeometry(sides, location, radius)
// which takes 3 arguments:
//   sides - how many edges the polygon has
//   location - position of the polygon center as THREE.Vector3
//   radius - radius of the polygon
// Return the mesh that defines the minimum number of triangles necessary
// to draw the polygon.
////////////////////////////////////////////////////////////////////////////////
/*global THREE, Coordinates, $, document*/

import * as THREE from 'three';

import { OBJLoader } from 'three/addons/loaders/OBJLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { dat } from './lib/dat.gui.min.js';

var camera, renderer;
var windowScale;

window.scene = new THREE.Scene();
import { Coordinates } from './lib/Coordinates.js';

function PolygonGeometry(sides, location, radius ) {
    var geo = new THREE.BufferGeometry();

    var vertices = [];
    for (var pt = 0; pt < sides; pt++) {
        var angle = (Math.PI / 2) + (pt / sides) * 2 * Math.PI;
        var x = Math.cos(angle);
        var y = Math.sin(angle);
        var z;
       vertices.push(new THREE.Vector3(radius * x + location.x,radius * y + location.y,location.z)
);


    }

    var faces = [];


    for (let i = 1; i < sides - 1; i++) {
        faces.push(
            vertices[0].x, vertices[0].y, vertices[0].z,
            vertices[i].x, vertices[i].y, vertices[i].z,
            vertices[i + 1].x, vertices[i + 1].y, vertices[i + 1].z
        );
    }



    const fv = new Float32Array(faces);
    geo.setAttribute('position', new THREE.BufferAttribute(fv, 3));

    return geo;
}

function init() {
    // Setting up some parameters
    var canvasWidth = 846;
    var canvasHeight = 494;
    var canvasRatio = canvasWidth / canvasHeight;

    // Camera: Y up, X right, Z up
    windowScale = 8;
    var windowWidth = windowScale * canvasRatio;
    var windowHeight = windowScale;

    camera = new THREE.OrthographicCamera(windowWidth / -2, windowWidth / 2, windowHeight / 2, windowHeight / -2, 0, 40);

    var focus = new THREE.Vector3(0, 0, 0);
    camera.position.x = focus.x;
    camera.position.y = focus.y;
    camera.position.z = 10;
    camera.lookAt(focus);

    renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
    renderer.gammaInput = true;
    renderer.gammaOutput = true;
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0xFFFFFF, 1.0);
}

function showGrids() {
    // Background grid and axes. Grid step size is 1, axes cross at 0, 0
    Coordinates.drawGrid({ size: 100, scale: 1, orientation: "z" });
    Coordinates.drawAxes({ axisLength: 11, axisOrientation: "x", axisRadius: 0.04 });
    Coordinates.drawAxes({ axisLength: 11, axisOrientation: "y", axisRadius: 0.04 });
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


    var geo = PolygonGeometry(8, new THREE.Vector3(3, 2, 0), 2);
    init();
    showGrids();
    var material = new THREE.MeshBasicMaterial({ color: 0xff0000, side: THREE.FrontSide });
    var mesh = new THREE.Mesh(geo, material);
    window.scene.add(mesh);
    addToDOM();
    render();
} catch (e) {
    var errorReport = "Your program encountered an unrecoverable error, can not draw on canvas. Error was:<br/><br/>";
    var container = document.getElementById('container');
    if (container) {
        container.innerHTML = errorReport + e;
    }
}
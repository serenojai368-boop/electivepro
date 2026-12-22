
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// SCENE AND CAMERA

const container = document.getElementById("scene-container");

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87bde5);
scene.fog = new THREE.Fog(0x87bde5, 45, 150);

const camera = new THREE.PerspectiveCamera(
    55,
    window.innerWidth / window.innerHeight,
    0.1,
    300
);

camera.position.set(0, 9, 22);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;

container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.05;
controls.minDistance = 7;
controls.maxDistance = 65;

// LIGHTING

const ambientLight = new THREE.HemisphereLight(
    0xc8e2ff,
    0x51483c,
    1.5
);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xffe3b0, 3);
sunLight.position.set(-25, 35, 15);
sunLight.castShadow = true;

sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -45;
sunLight.shadow.camera.right = 45;
sunLight.shadow.camera.top = 45;
sunLight.shadow.camera.bottom = -45;

scene.add(sunLight);

// MATERIALS

const roadMaterial = new THREE.MeshStandardMaterial({
    color: 0x292d31,
    roughness: 0.92
});

const sidewalkMaterial = new THREE.MeshStandardMaterial({
    color: 0x92918c,
    roughness: 0.9
});

const concreteMaterial = new THREE.MeshStandardMaterial({
    color: 0xaaa69e,
    roughness: 0.9
});

const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x52764a,
    roughness: 1
});

// GROUND AND ROAD

function createBox(width, height, depth, material, x, y, z) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    scene.add(mesh);
    return mesh;
}

createBox(100, 0.3, 220, grassMaterial, 0, -0.25, -65);

createBox(12, 0.12, 210, roadMaterial, 0, -0.02, -65);

// Sidewalks
createBox(3, 0.35, 210, sidewalkMaterial, -7.5, 0.1, -65);
createBox(3, 0.35, 210, sidewalkMaterial, 7.5, 0.1, -65);

// Road edges
const edgeMaterial = new THREE.MeshStandardMaterial({
    color: 0xe7e3d6
});

createBox(0.15, 0.02, 210, edgeMaterial, -5.75, 0.06, -65);
createBox(0.15, 0.02, 210, edgeMaterial, 5.75, 0.06, -65);

// Lane markings
const laneMarks = [];

for (let z = 25; z > -170; z -= 9) {
    const mark = createBox(
        0.16,
        0.025,
        4,
        new THREE.MeshStandardMaterial({ color: 0xf5f0df }),
        0,
        0.065,
        z
    );

    laneMarks.push(mark);
}

// BUILDINGS

const buildingMaterials = [
    0xb6aaa0,
    0x8e969b,
    0xc2b8a5,
    0x777f85,
    0xb7b0a6,
    0x99918a
];

const buildings = [];

function createBuilding(x, z, width, height, depth, color) {
    const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.85
    });

    const building = createBox(
        width,
        height,
        depth,
        material,
        x,
        height / 2,
        z
    );

    buildings.push(building);

    // Roof
    createBox(
        width + 0.25,
        0.3,
        depth + 0.25,
        new THREE.MeshStandardMaterial({ color: 0x55585a }),
        x,
        height + 0.15,
        z
    );

    // Windows facing the road
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x8ab5c9,
        metalness: 0.35,
        roughness: 0.25,
        emissive: 0x000000
    });

    const columns = Math.max(2, Math.floor(width / 2.2));
    const rows = Math.max(2, Math.floor(height / 2.5));

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < columns; col++) {
            const wx = x - width / 2 + 1 + col * (width - 2) / Math.max(1, columns - 1);
            const wy = 1.7 + row * 2.4;

            if (wy > height - 0.5) continue;

            const windowMesh = new THREE.Mesh(
                new THREE.BoxGeometry(0.85, 1.15, 0.07),
                windowMaterial.clone()
            );

            windowMesh.position.set(
                wx,
                wy,
                z + depth / 2 + 0.05
            );

            scene.add(windowMesh);
            building.userData.windows ??= [];
            building.userData.windows.push(windowMesh);
        }
    }

    // Entrance
    const door = createBox(
        1.3,
        2.3,
        0.12,
        new THREE.MeshStandardMaterial({ color: 0x51483f }),
        x,
        1.15,
        z + depth / 2 + 0.08
    );

    return building;
}

// Buildings on both sides of the street
for (let i = 0; i < 13; i++) {
    const z = 17 - i * 14;
    const height = 9 + Math.random() * 13;
    const width = 7 + Math.random() * 3;
    const depth = 8 + Math.random() * 4;

    const color = buildingMaterials[
        Math.floor(Math.random() * buildingMaterials.length)
    ];

    createBuilding(
        -12 - Math.random() * 2,
        z,
        width,
        height,
        depth,
        color
    );

    createBuilding(
        12 + Math.random() * 2,
        z - 5,
        width,
        height + Math.random() * 5,
        depth,
        color
    );
}

// TREES

const treeGroups = [];

function createTree(x, z) {
    const group = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.25, 2.3, 8),
        new THREE.MeshStandardMaterial({ color: 0x65452c })
    );

    trunk.position.y = 1.15;
    trunk.castShadow = true;
    group.add(trunk);

    const leavesMaterial = new THREE.MeshStandardMaterial({
        color: 0x356b3c,
        roughness: 1
    });

    const leaf1 = new THREE.Mesh(
        new THREE.SphereGeometry(1.15, 12, 10),
        leavesMaterial
    );

    leaf1.position.set(0, 2.9, 0);
    leaf1.scale.set(1, 1.15, 1);
    leaf1.castShadow = true;
    group.add(leaf1);

    const leaf2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.85, 12, 10),
        leavesMaterial.clone()
    );

    leaf2.position.set(0.45, 3.5, 0.1);
    leaf2.castShadow = true;
    group.add(leaf2);

    group.position.set(x, 0.3, z);
    scene.add(group);

    treeGroups.push(group);
}

for (let z = 20; z > -165; z -= 13) {
    createTree(-9.3, z);
    createTree(9.3, z - 5);
}

// STREETLIGHTS

const streetLights = [];

function createStreetLight(x, z) {
    const group = new THREE.Group();

    const poleMaterial = new THREE.MeshStandardMaterial({
        color: 0x30383b,
        metalness: 0.7,
        roughness: 0.35
    });

    const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09, 0.13, 6, 10),
        poleMaterial
    );

    pole.position.y = 3;
    group.add(pole);

    const arm = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.1, 0.12),
        poleMaterial
    );

    arm.position.set(x < 0 ? 0.65 : -0.65, 5.8, 0);
    group.add(arm);

    const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.16, 0.35),
        new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xffd58a,
            emissiveIntensity: 0
        })
    );

    lamp.position.set(x < 0 ? 1.2 : -1.2, 5.7, 0);
    group.add(lamp);

    const light = new THREE.PointLight(0xffd58a, 0, 13, 2);
    light.position.copy(lamp.position);
    light.position.y -= 0.3;
    group.add(light);

    group.position.set(x, 0, z);
    scene.add(group);

    streetLights.push({ lamp, light });
}

for (let z = 15; z > -160; z -= 25) {
    createStreetLight(-8.7, z);
    createStreetLight(8.7, z - 12);
}

// CAR

const car = new THREE.Group();

const carPaint = new THREE.MeshStandardMaterial({
    color: 0xb52625,
    metalness: 0.65,
    roughness: 0.3
});

const carBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.65, 4.2),
    carPaint
);

carBody.position.y = 0.85;
carBody.castShadow = true;
car.add(carBody);

// Car hood
const hood = new THREE.Mesh(
    new THREE.BoxGeometry(2, 0.22, 1.1),
    carPaint
);

hood.position.set(0, 1.15, -1.35);
car.add(hood);

// Cabin
const cabin = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.85, 2),
    new THREE.MeshStandardMaterial({
        color: 0x263b49,
        metalness: 0.5,
        roughness: 0.2
    })
);

cabin.position.set(0, 1.55, 0.25);
cabin.castShadow = true;
car.add(cabin);

// Front windshield
const windshield = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.65, 0.08),
    new THREE.MeshStandardMaterial({
        color: 0x9bbdce,
        metalness: 0.4,
        roughness: 0.18
    })
);

windshield.position.set(0, 1.57, -0.77);
windshield.rotation.x = -0.15;
car.add(windshield);

// Wheels
const wheels = [];

const wheelMaterial = new THREE.MeshStandardMaterial({
    color: 0x151719,
    roughness: 0.85
});

const rimMaterial = new THREE.MeshStandardMaterial({
    color: 0xb7bec2,
    metalness: 0.8,
    roughness: 0.3
});

for (const x of [-1.05, 1.05]) {
    for (const z of [-1.35, 1.35]) {
        const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.42, 0.24, 20),
            wheelMaterial
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, 0.48, z);
        wheel.castShadow = true;
        car.add(wheel);
        wheels.push(wheel);

        const rim = new THREE.Mesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.25, 16),
            rimMaterial
        );

        rim.rotation.z = Math.PI / 2;
        rim.position.copy(wheel.position);
        car.add(rim);
    }
}

// Headlights and tail lights
const headlightMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xffffff,
    emissiveIntensity: 0.2
});

const tailMaterial = new THREE.MeshStandardMaterial({
    color: 0xff1111,
    emissive: 0xff0000,
    emissiveIntensity: 0.3
});

for (const x of [-0.72, 0.72]) {
    const headlight = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.2, 0.08),
        headlightMaterial.clone()
    );

    headlight.position.set(x, 0.95, -2.13);
    car.add(headlight);

    const tail = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.2, 0.08),
        tailMaterial.clone()
    );

    tail.position.set(x, 0.95, 2.13);
    car.add(tail);
}

car.position.set(0, 0, 9);
scene.add(car);

// TRAFFIC LIGHT

const trafficGroup = new THREE.Group();

const trafficPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.16, 5, 10),
    new THREE.MeshStandardMaterial({ color: 0x303438 })
);

trafficPole.position.y = 2.5;
trafficGroup.add(trafficPole);

const trafficBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 2, 0.5),
    new THREE.MeshStandardMaterial({ color: 0x202426 })
);

trafficBox.position.set(0, 5.5, 0);
trafficGroup.add(trafficBox);

const signalLights = [];

for (let i = 0; i < 3; i++) {
    const colors = [0xff2020, 0xffb000, 0x20dd55];

    const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 16, 16),
        new THREE.MeshStandardMaterial({
            color: colors[i],
            emissive: colors[i],
            emissiveIntensity: 0.2
        })
    );

    light.position.set(0, 6.15 - i * 0.62, 0.28);
    trafficGroup.add(light);
    signalLights.push(light);
}

trafficGroup.position.set(4.8, 0, -12);
scene.add(trafficGroup);

// CLOUDS

const clouds = [];

function createCloud(x, y, z) {
    const cloud = new THREE.Group();

    const cloudMaterial = new THREE.MeshStandardMaterial({
        color: 0xf5f7fa,
        roughness: 1
    });

    const parts = [
        [-1, 0, 0, 1],
        [0, 0.35, 0, 1.2],
        [1, 0, 0, 0.9],
        [0.3, -0.25, 0.3, 0.9]
    ];

    for (const [px, py, pz, size] of parts) {
        const part = new THREE.Mesh(
            new THREE.SphereGeometry(size, 16, 12),
            cloudMaterial
        );

        part.position.set(px, py, pz);
        cloud.add(part);
    }

    cloud.position.set(x, y, z);
    scene.add(cloud);
    clouds.push(cloud);
}

createCloud(-17, 18, -25);
createCloud(15, 20, -55);
createCloud(-8, 17, -90);
createCloud(22, 19, -120);

// RAIN

const rainCount = 1500;
const rainPositions = new Float32Array(rainCount * 3);
const rainSpeeds = [];

for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 55;
    rainPositions[i * 3 + 1] = Math.random() * 30;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 100 - 25;

    rainSpeeds.push(0.15 + Math.random() * 0.2);
}

const rainGeometry = new THREE.BufferGeometry();
rainGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(rainPositions, 3)
);

const rain = new THREE.Points(
    rainGeometry,
    new THREE.PointsMaterial({
        color: 0xb8d5ee,
        size: 0.09,
        transparent: true,
        opacity: 0.7
    })
);

scene.add(rain);
rain.visible = false;

// SIMULATION SETTINGS

let running = true;
let automaticTime = true;
let dayAmount = 1;
let simulationMinutes = 720;
let weather = "sunny";
let carSpeed = 1.4;
let trafficState = "GREEN";
let trafficTimer = 0;
let carPosition = 9;
let fogEnabled = false;

const clock = new THREE.Clock();

const skyDay = new THREE.Color(0x87bde5);
const skyNight = new THREE.Color(0x080e25);
const fogDay = new THREE.Color(0x9bbbd0);
const fogNight = new THREE.Color(0x10182d);

// TIME AND LIGHTING

function updateTime(delta) {
    if (automaticTime && running) {
        simulationMinutes += delta * 2.5;

        if (simulationMinutes >= 1440) {
            simulationMinutes = 0;
        }
    }

    const hours = Math.floor(simulationMinutes / 60);
    const minutes = Math.floor(simulationMinutes % 60);

    const displayHour = hours % 12 || 12;
    const suffix = hours >= 12 ? "PM" : "AM";

    document.getElementById("timeDisplay").textContent =
        `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;

    const sunLevel = Math.sin(
        (simulationMinutes / 1440) * Math.PI * 2 - Math.PI / 2
    );

    dayAmount = THREE.MathUtils.clamp(
        (sunLevel + 0.18) / 0.75,
        0,
        1
    );

    updateLighting();
}

function updateLighting() {
    const nightAmount = 1 - dayAmount;

    scene.background.copy(skyNight).lerp(skyDay, dayAmount);

    ambientLight.intensity = 0.3 + dayAmount * 1.4;
    sunLight.intensity = 0.15 + dayAmount * 2.85;

    sunLight.color.set(0xffffff).lerp(
        new THREE.Color(0xffd6a0),
        1 - dayAmount
    );

    scene.fog.color.copy(fogNight).lerp(fogDay, dayAmount);

    for (const light of streetLights) {
        light.light.intensity = nightAmount * 2.5;
        light.lamp.material.emissiveIntensity = nightAmount * 1.8;
    }

    for (const building of buildings) {
        for (const window of building.userData.windows || []) {
            window.material.emissive.set(0xffc66d);
            window.material.emissiveIntensity = nightAmount * 0.8;
        }
    }

    document.getElementById("environmentDisplay").textContent =
        dayAmount > 0.55 ? "Daytime" :
        dayAmount < 0.25 ? "Nighttime" : "Sunset / Sunrise";
}

// WEATHER

function changeWeather(value) {
    weather = value;

    rain.visible = weather === "rainy";

    clouds.forEach(cloud => {
        cloud.visible = weather !== "sunny";
    });

    if (weather === "foggy") {
        scene.fog.near = 5;
        scene.fog.far = 48;
    } else if (weather === "rainy") {
        scene.fog.near = 15;
        scene.fog.far = 90;
    } else {
        scene.fog.near = 45;
        scene.fog.far = 150;
    }

    if (fogEnabled && weather !== "foggy") {
        scene.fog.near = 5;
        scene.fog.far = 48;
    }

    document.getElementById("weatherDisplay").textContent =
        value.charAt(0).toUpperCase() + value.slice(1);
}

function updateRain() {
    if (!rain.visible || !running) return;

    const positions = rain.geometry.attributes.position.array;

    for (let i = 0; i < rainCount; i++) {
        positions[i * 3 + 1] -= rainSpeeds[i];

        if (positions[i * 3 + 1] < 0) {
            positions[i * 3 + 1] = 25 + Math.random() * 8;
        }
    }

    rain.geometry.attributes.position.needsUpdate = true;
}

// TRAFFIC LIGHT

let manualTraffic = false;

function setTrafficLight(state) {

    manualTraffic = true;
    trafficState = state;

    // Turn off all traffic lights
    signalLights.forEach(light => {
        light.material.emissiveIntensity = 0.05;
    });

    // Select active light
    const activeIndex = {
        RED: 0,
        YELLOW: 1,
        GREEN: 2
    }[state];

    signalLights[activeIndex].material.emissiveIntensity = 3;

    // Update text display
    document.getElementById("trafficDisplay").textContent = state;

    // Update button design
    document.querySelectorAll(".traffic-btn").forEach(button => {
        button.classList.remove("active");
    });

    const button = document.getElementById(
        state.toLowerCase() + "Btn"
    );

    if (button) {
        button.classList.add("active");
    }
}

function updateTraffic(delta) {

    if (manualTraffic) return;

    trafficTimer += delta;

    const cycle = trafficTimer % 14;

    if (cycle < 7) {
        trafficState = "GREEN";
    } else if (cycle < 9) {
        trafficState = "YELLOW";
    } else {
        trafficState = "RED";
    }

    const activeIndex = {
        RED: 0,
        YELLOW: 1,
        GREEN: 2
    }[trafficState];

    signalLights.forEach((light, index) => {
        light.material.emissiveIntensity =
            index === activeIndex ? 3 : 0.05;
    });

    document.getElementById("trafficDisplay").textContent =
        trafficState;
}


// CAMERA VIEWS

function changeCamera(view) {
    if (view === "street") {
        camera.position.set(0, 9, 22);
        controls.target.set(0, 1, 0);
    }

    if (view === "front") {
        camera.position.set(0, 5, 17);
        controls.target.set(0, 1, -8);
    }

    if (view === "side") {
        camera.position.set(20, 7, 3);
        controls.target.set(0, 1, 0);
    }

    if (view === "top") {
        camera.position.set(0, 32, 2);
        controls.target.set(0, 0, -5);
    }

    controls.update();
}

// BUTTON EVENTS

manualTraffic = false;
trafficTimer = 0;

document.getElementById("greenBtn").addEventListener("click", () => {
    setTrafficLight("GREEN");
});

document.getElementById("yellowBtn").addEventListener("click", () => {
    setTrafficLight("YELLOW");
});

document.getElementById("redBtn").addEventListener("click", () => {
    setTrafficLight("RED");
});


document.getElementById("startBtn").addEventListener("click", () => {
    running = true;
});

document.getElementById("pauseBtn").addEventListener("click", () => {
    running = false;
});

document.getElementById("resetBtn").addEventListener("click", () => {
    running = true;
    automaticTime = true;
    simulationMinutes = 720;
    trafficTimer = 0;
    carPosition = 9;
    car.position.z = carPosition;

    document.getElementById("weatherSelect").value = "sunny";
    document.getElementById("speedSelect").value = "1.4";
    document.getElementById("cameraSelect").value = "street";

    carSpeed = 1.4;
    changeWeather("sunny");
    changeCamera("street");
});

document.getElementById("dayBtn").addEventListener("click", () => {
    automaticTime = false;
    simulationMinutes = 720;
    updateLighting();
});

document.getElementById("nightBtn").addEventListener("click", () => {
    automaticTime = false;
    simulationMinutes = 0;
    updateLighting();
});

document.getElementById("autoBtn").addEventListener("click", () => {
    automaticTime = true;
});

document.getElementById("weatherSelect").addEventListener("change", event => {
    changeWeather(event.target.value);
});

document.getElementById("speedSelect").addEventListener("change", event => {
    carSpeed = Number(event.target.value);

    document.getElementById("speedDisplay").textContent =
        event.target.options[event.target.selectedIndex].text;
});

document.getElementById("cameraSelect").addEventListener("change", event => {
    changeCamera(event.target.value);
});

// ANIMATION

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    if (running) {
        updateTime(delta);
        updateTraffic(delta);
        updateRain();

        
// Move car along the street
const stopLine = -7;

    if (trafficState === "GREEN") {

        carPosition -= carSpeed * delta * 4;

    } else {

        // Stop the car before the traffic light
        if (carPosition > stopLine) {
            carPosition -= carSpeed * delta * 4;

            if (carPosition < stopLine) {
                carPosition = stopLine;
            }
        }

    }

    if (carPosition < -35) {
        carPosition = 12;
    }

    car.position.z = carPosition;

    // Rotate wheels only when the car moves
    if (trafficState === "GREEN" || carPosition > stopLine) {
        wheels.forEach(wheel => {
            wheel.rotation.x += carSpeed * delta * 3;
        });
    }

        // Rotate wheels
        wheels.forEach(wheel => {
            wheel.rotation.x += carSpeed * delta * 3;
        });

        // Move clouds slowly
        clouds.forEach(cloud => {
            cloud.position.x += delta * 0.25;

            if (cloud.position.x > 35) {
                cloud.position.x = -35;
            }
        });

        // Gentle tree movement
        treeGroups.forEach((tree, index) => {
            tree.rotation.z = Math.sin(
                clock.elapsedTime * 1.1 + index
            ) * 0.015;
        });
    }

    controls.update();
    renderer.render(scene, camera);
}

// WINDOW RESIZE

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// INITIALIZE
changeWeather("sunny");
updateLighting();
animate();

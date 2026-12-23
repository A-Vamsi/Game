
import * as THREE from 'three';

// ---------------- SCENE ----------------

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 35, 150);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    300
);

camera.position.set(0, 5, 11);

const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.getElementById("game").prepend(renderer.domElement);

// ---------------- LIGHTS ----------------

scene.add(new THREE.HemisphereLight(0xffffff, 0x557744, 2));

const sunlight = new THREE.DirectionalLight(0xffffff, 2);
sunlight.position.set(-10, 20, 10);
sunlight.castShadow = true;
scene.add(sunlight);

// ---------------- MATERIALS ----------------

const black = new THREE.MeshStandardMaterial({ color: 0x111111 });
const red = new THREE.MeshStandardMaterial({
    color: 0xe60000,
    metalness: 0.5,
    roughness: 0.3
});
const silver = new THREE.MeshStandardMaterial({
    color: 0xaaaaaa,
    metalness: 0.8,
    roughness: 0.3
});
const rubber = new THREE.MeshStandardMaterial({ color: 0x151515 });
const white = new THREE.MeshStandardMaterial({ color: 0xffffff });
const green = new THREE.MeshStandardMaterial({ color: 0x228b22 });

// ---------------- GROUND ----------------

const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({ color: 0x438b38 })
);

ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.12;
ground.position.z = -50;
ground.receiveShadow = true;
scene.add(ground);

// ---------------- ROAD ----------------

const road = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 200),
    new THREE.MeshStandardMaterial({ color: 0x303030 })
);

road.rotation.x = -Math.PI / 2;
road.position.z = -50;
road.receiveShadow = true;
scene.add(road);

// Road borders
for (const x of [-6, 6]) {
    const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.04, 200),
        white
    );
    line.position.set(x, 0.03, -50);
    scene.add(line);
}

// Moving lane markers
const laneMarkers = [];

for (let i = 0; i < 20; i++) {
    for (const x of [-2, 2]) {
        const marker = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 0.04, 3),
            white
        );

        marker.position.set(x, 0.04, -i * 10);
        scene.add(marker);
        laneMarkers.push(marker);
    }
}

// ---------------- TREES ----------------

const trees = [];

function createTree(x, z) {
    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.3, 2, 8),
        new THREE.MeshStandardMaterial({ color: 0x754321 })
    );

    trunk.position.y = 1;

    const leaves = new THREE.Mesh(
        new THREE.ConeGeometry(1.2, 3, 8),
        green
    );

    leaves.position.y = 3;

    tree.add(trunk, leaves);
    tree.position.set(x, 0, z);
    scene.add(tree);
    trees.push(tree);
}

for (let i = 0; i < 30; i++) {
    createTree(-10, -i * 10);
    createTree(10, -i * 10);
}

// ---------------- CREATE BIKE ----------------

const bike = new THREE.Group();

function addBikePart(geometry, material, x, y, z) {
    const part = new THREE.Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = true;
    bike.add(part);
    return part;
}

// Bike body
addBikePart(
    new THREE.BoxGeometry(0.65, 0.55, 1.5),
    red, 0, 0.85, 0
);

// Fuel tank
addBikePart(
    new THREE.BoxGeometry(0.8, 0.5, 0.8),
    red, 0, 1.3, -0.2
);

// Seat
addBikePart(
    new THREE.BoxGeometry(0.65, 0.18, 0.8),
    black, 0, 1.4, 0.65
);

// Wheels
const wheels = [];

function createWheel(z) {
    const wheel = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.14, 12, 24),
        rubber
    );

    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.55, z);
    wheel.castShadow = true;

    bike.add(wheel);
    wheels.push(wheel);

    const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.31, 0.035, 8, 20),
        silver
    );

    rim.rotation.y = Math.PI / 2;
    rim.position.copy(wheel.position);
    bike.add(rim);
}

createWheel(-1);
createWheel(1);

// Front fork
addBikePart(
    new THREE.CylinderGeometry(0.07, 0.07, 1.1),
    silver, 0, 0.85, -0.8
);

// Handlebar
addBikePart(
    new THREE.CylinderGeometry(0.06, 0.06, 1.2),
    black, 0, 1.65, -0.9
).rotation.z = Math.PI / 2;

// Headlight
addBikePart(
    new THREE.SphereGeometry(0.23, 16, 16),
    white, 0, 1.4, -0.95
);

// Rider body
addBikePart(
    new THREE.CapsuleGeometry(0.3, 0.6, 4, 8),
    black, 0, 2, 0.05
).rotation.x = -0.3;

// Rider head
addBikePart(
    new THREE.SphereGeometry(0.27, 16, 16),
    new THREE.MeshStandardMaterial({ color: 0xffcc99 }),
    0, 2.65, -0.3
);

// Helmet
addBikePart(
    new THREE.SphereGeometry(0.32, 16, 16),
    black, 0, 2.72, -0.3
);

bike.position.set(0, 0, 5);
scene.add(bike);

// ---------------- TRAFFIC ----------------

const obstacles = [];
const carColors = [0x0066ff, 0xffcc00, 0xffffff, 0x22aa55];

function createCar() {
    const car = new THREE.Group();

    const color = new THREE.MeshStandardMaterial({
        color: carColors[Math.floor(Math.random() * carColors.length)]
    });

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 1, 2.5),
        color
    );

    body.position.y = 0.7;
    body.castShadow = true;
    car.add(body);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, 0.6, 1.3),
        new THREE.MeshStandardMaterial({ color: 0x222222 })
    );

    roof.position.y = 1.45;
    car.add(roof);

    const wheelsPositions = [
        [-0.8, 0.35, -0.8],
        [0.8, 0.35, -0.8],
        [-0.8, 0.35, 0.8],
        [0.8, 0.35, 0.8]
    ];

    wheelsPositions.forEach(([x, y, z]) => {
        const wheel = new THREE.Mesh(
            new THREE.CylinderGeometry(0.3, 0.3, 0.2, 12),
            rubber
        );

        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(x, y, z);
        car.add(wheel);
    });

    const lane = [-4, 0, 4][Math.floor(Math.random() * 3)];

    car.position.set(lane, 0, -100);
    scene.add(car);
    obstacles.push(car);
}

// ---------------- GAME VARIABLES ----------------

let speed = 0;
let score = 0;
let running = false;
let gameOver = false;

let spawnTimer = 0;
let lastTime = 0;

const keys = {
    left: false,
    right: false,
    accelerate: false,
    brake: false
};

// ---------------- KEYBOARD ----------------

window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = true;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = true;
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.accelerate = true;
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") keys.brake = true;
});

window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") keys.left = false;
    if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") keys.right = false;
    if (e.key === "ArrowUp" || e.key.toLowerCase() === "w") keys.accelerate = false;
    if (e.key === "ArrowDown" || e.key.toLowerCase() === "s") keys.brake = false;
});

// Mobile and on-screen buttons
function bindButton(id, key) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        keys[key] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(event => {
        button.addEventListener(event, () => {
            keys[key] = false;
        });
    });
}

bindButton("leftBtn", "left");
bindButton("rightBtn", "right");
bindButton("accelerateBtn", "accelerate");
bindButton("brakeBtn", "brake");

// ---------------- START GAME ----------------

const message = document.getElementById("message");

document.getElementById("startBtn").addEventListener("click", startGame);

function startGame() {
    obstacles.forEach(car => scene.remove(car));
    obstacles.length = 0;

    bike.position.set(0, 0, 5);

    speed = 0;
    score = 0;
    spawnTimer = 0;
    gameOver = false;
    running = true;

    Object.keys(keys).forEach(key => keys[key] = false);

    document.getElementById("score").textContent = "0";
    document.getElementById("speed").textContent = "0";

    message.style.display = "none";
}

// ---------------- COLLISION ----------------

function checkCollision() {
    for (const car of obstacles) {
        const dx = Math.abs(bike.position.x - car.position.x);
        const dz = Math.abs(bike.position.z - car.position.z);

        if (dx < 1.1 && dz < 1.7) {
            endGame();
            return;
        }
    }

    if (Math.abs(bike.position.x) > 5.1) {
        endGame();
    }
}

// ---------------- GAME OVER ----------------

function endGame() {
    if (gameOver) return;

    gameOver = true;
    running = false;
    speed = 0;

    message.innerHTML = `
        <h1>GAME OVER!</h1>
        <p>Your Score: ${Math.floor(score)}</p>
        <button id="startBtn">PLAY AGAIN</button>
    `;

    message.style.display = "flex";

    document.getElementById("startBtn").addEventListener("click", startGame);
}

// ---------------- ANIMATION ----------------

function animate(time) {
    requestAnimationFrame(animate);

    const delta = Math.min((time - lastTime) / 1000 || 0, 0.05);
    lastTime = time;

    if (running) {

        // Acceleration and braking
        if (keys.accelerate) {
            speed = Math.min(speed + 25 * delta, 100);
        } else {
            speed = Math.max(speed - 10 * delta, 30);
        }

        if (keys.brake) {
            speed = Math.max(speed - 55 * delta, 0);
        }

        // Bike movement
        if (keys.left) bike.position.x -= 8 * delta;
        if (keys.right) bike.position.x += 8 * delta;

        bike.position.x = THREE.MathUtils.clamp(
            bike.position.x, -5.5, 5.5
        );

        // Lean bike when turning
        const targetRotation = keys.left ? 0.2 : keys.right ? -0.2 : 0;

        bike.rotation.z = THREE.MathUtils.lerp(
            bike.rotation.z, targetRotation, 5 * delta
        );

        // Rotate wheels
        wheels.forEach(wheel => {
            wheel.rotation.x += speed * delta * 0.15;
        });

        // Move road markers
        const movement = speed * delta * 0.65;

        laneMarkers.forEach(marker => {
            marker.position.z += movement;

            if (marker.position.z > 10) {
                marker.position.z -= 200;
            }
        });

        // Move trees
        trees.forEach(tree => {
            tree.position.z += movement;

            if (tree.position.z > 15) {
                tree.position.z -= 300;
            }
        });

        // Spawn traffic
        spawnTimer += delta;

        if (spawnTimer > 1.6) {
            createCar();
            spawnTimer = 0;
        }

        // Move traffic
        obstacles.forEach(car => {
            car.position.z += movement;

            if (car.position.z > 15) {
                scene.remove(car);
            }
        });

        // Remove old traffic
        for (let i = obstacles.length - 1; i >= 0; i--) {
            if (obstacles[i].position.z > 15) {
                obstacles.splice(i, 1);
            }
        }

        checkCollision();

        score += speed * delta * 0.1;

        document.getElementById("score").textContent =
            Math.floor(score);

        document.getElementById("speed").textContent =
            Math.floor(speed);

    }

    // Camera follows bike
    camera.position.x = THREE.MathUtils.lerp(
        camera.position.x,
        bike.position.x * 0.5,
        3 * delta
    );

    camera.lookAt(bike.position.x * 0.3, 1, -5);

    renderer.render(scene, camera);
}

requestAnimationFrame(animate);

// ---------------- RESPONSIVE ----------------

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});

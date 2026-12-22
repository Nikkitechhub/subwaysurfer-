let scene, camera, renderer;
let player;
let obstacles = [];
let coins = [];

let lane = 0;
let score = 0;
let coinCount = 0;
let speed = 0.3;

let running = false;
let jumping = false;
let sliding = false;
let jumpTime = 0;

const lanePositions = [-3, 0, 3];

function startGame() {

    document.getElementById("menu").style.display = "none";

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb);

    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 6, 10);
    camera.lookAt(0, 1, -5);

    renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    document.body.appendChild(renderer.domElement);

    let light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(0, 10, 5);
    scene.add(light);

    scene.add(new THREE.AmbientLight(0xffffff, 0.6));

    // Ground

    let ground = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 300),
        new THREE.MeshStandardMaterial({
            color: 0x444444
        })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -100;
    scene.add(ground);

    // Railway tracks

    for (let i = -1; i <= 1; i++) {

        let rail = new THREE.Mesh(
            new THREE.BoxGeometry(0.15, 0.15, 300),
            new THREE.MeshStandardMaterial({
                color: 0xaaaaaa
            })
        );

        rail.position.set(i * 3, 0.15, -100);
        scene.add(rail);
    }

    // Player

    player = new THREE.Group();

    let body = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.5, 0.6),
        new THREE.MeshStandardMaterial({
            color: 0x00aaff
        })
    );

    body.position.y = 1;
    player.add(body);

    let head = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 16),
        new THREE.MeshStandardMaterial({
            color: 0xffcc99
        })
    );

    head.position.y = 2;
    player.add(head);

    player.position.set(0, 0, 4);
    scene.add(player);

    lane = 0;
    score = 0;
    coinCount = 0;
    speed = 0.3;
    obstacles = [];
    coins = [];

    running = true;

    document.getElementById("gameOver").style.display = "none";

    spawnObjects();

    animate();
}

// Obstacles and coins

function spawnObjects() {

    if (!running) return;

    let z = -60;

    // Train

    let train = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 3, 8),
        new THREE.MeshStandardMaterial({
            color: 0xff3333
        })
    );

    train.position.set(
        lanePositions[Math.floor(Math.random() * 3)],
        1.5,
        z
    );

    scene.add(train);
    obstacles.push(train);

    // Coins

    for (let i = 0; i < 5; i++) {

        let coin = new THREE.Mesh(
            new THREE.TorusGeometry(0.35, 0.12, 8, 16),
            new THREE.MeshStandardMaterial({
                color: 0xffcc00,
                metalness: 0.8
            })
        );

        coin.position.set(
            lanePositions[Math.floor(Math.random() * 3)],
            1,
            z - 10 - i * 3
        );

        scene.add(coin);
        coins.push(coin);
    }

    setTimeout(spawnObjects, 1800);
}

// Movement

function moveLeft() {
    if (running && lane > -1) {
        lane--;
    }
}

function moveRight() {
    if (running && lane < 1) {
        lane++;
    }
}

function jump() {
    if (running && !jumping && !sliding) {
        jumping = true;
        jumpTime = 0;
    }
}

function slide() {
    if (running && !jumping && !sliding) {
        sliding = true;
        player.scale.y = 0.5;

        setTimeout(() => {
            sliding = false;
            player.scale.y = 1;
        }, 700);
    }
}

// Keyboard controls

document.addEventListener("keydown", e => {

    if (e.key === "ArrowLeft" || e.key === "a") {
        moveLeft();
    }

    if (e.key === "ArrowRight" || e.key === "d") {
        moveRight();
    }

    if (e.key === "ArrowUp" || e.key === " ") {
        jump();
    }

    if (e.key === "ArrowDown" || e.key === "s") {
        slide();
    }
});

// Main game loop

function animate() {

    if (!running) return;

    requestAnimationFrame(animate);

    // Player movement

    player.position.x +=
        (lanePositions[lane] - player.position.x) * 0.2;

    // Jump physics

    if (jumping) {

        jumpTime += 0.08;

        player.position.y = Math.sin(jumpTime * Math.PI) * 3;

        if (jumpTime >= 1) {
            jumping = false;
            player.position.y = 0;
        }
    }

    // Move obstacles

    obstacles.forEach((obj, index) => {

        obj.position.z += speed;

        if (
            Math.abs(player.position.x - obj.position.x) < 1.5 &&
            Math.abs(player.position.z - obj.position.z) < 4 &&
            player.position.y < 1.5
        ) {
            endGame();
        }

        if (obj.position.z > 12) {
            scene.remove(obj);
            obstacles.splice(index, 1);
        }
    });

    // Move coins

    coins.forEach((coin, index) => {

        coin.position.z += speed;

        coin.rotation.y += 0.1;

        if (
            Math.abs(player.position.x - coin.position.x) < 1 &&
            Math.abs(player.position.z - coin.position.z) < 1.5
        ) {

            coinCount++;

            scene.remove(coin);
            coins.splice(index, 1);

            document.getElementById("coins").innerText =
                "Coins: " + coinCount;
        }

        if (coin.position.z > 12) {
            scene.remove(coin);
            coins.splice(index, 1);
        }
    });

    // Score and speed

    score++;

    speed += 0.00005;

    document.getElementById("score").innerText =
        "Score: " + score;

    renderer.render(scene, camera);
}

// Game over

function endGame() {

    running = false;

    document.getElementById("gameOver").style.display = "block";

    document.getElementById("finalScore").innerText =
        "Score: " + score + " | Coins: " + coinCount;
}

// Restart

function restartGame() {

    location.reload();
}

// Screen resize

window.addEventListener("resize", () => {

    if (!camera) return;

    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});

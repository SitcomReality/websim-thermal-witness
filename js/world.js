import * as THREE from 'three';

export class World {
    constructor(scene, scenario) {
        this.scene = scene;
        this.scenario = scenario;
        this.observables = [];
        this.observationCount = 0;
        this.erosionLevel = 0;
    }

    async generate() {
        // Generate world based on scenario
        switch(this.scenario) {
            case 'lighthouse':
                this.generateLighthouse();
                break;
            case 'ship':
                this.generateShip();
                break;
            case 'void':
                this.generateVoid();
                break;
            case 'apartment':
                this.generateApartment();
                break;
        }

        this.generateSky();
    }

    generateLighthouse() {
        // Ground
        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(50, 50),
            new THREE.MeshStandardMaterial({ color: 0x2a2a2a })
        );
        ground.rotation.x = -Math.PI / 2;
        this.scene.add(ground);

        // Lighthouse tower
        const tower = new THREE.Mesh(
            new THREE.CylinderGeometry(2, 2.5, 15, 8),
            new THREE.MeshStandardMaterial({ color: 0xeeeeee })
        );
        tower.position.set(0, 7.5, -10);
        this.scene.add(tower);

        // Light room
        const lightRoom = new THREE.Mesh(
            new THREE.CylinderGeometry(2.5, 2.5, 3, 8),
            new THREE.MeshStandardMaterial({ color: 0x444444 })
        );
        lightRoom.position.set(0, 16, -10);
        this.scene.add(lightRoom);

        // Observable: the light itself
        const light = new THREE.Mesh(
            new THREE.SphereGeometry(1, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xffffaa })
        );
        light.position.set(0, 16, -10);
        light.userData = { interactable: true, type: 'observable', name: 'The Light' };
        this.scene.add(light);
        this.observables.push(light);

        // Rocks
        for (let i = 0; i < 20; i++) {
            const rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(Math.random() * 2 + 0.5, 0),
                new THREE.MeshStandardMaterial({ color: 0x333333 })
            );
            rock.position.set(
                (Math.random() - 0.5) * 40,
                Math.random() * 0.5,
                (Math.random() - 0.5) * 40
            );
            this.scene.add(rock);
        }
    }

    generateShip() {
        // Floor
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(30, 30),
            new THREE.MeshStandardMaterial({ color: 0x1a1a1a })
        );
        floor.rotation.x = -Math.PI / 2;
        this.scene.add(floor);

        // Walls
        const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2a2a });

        const wall1 = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 0.5), wallMaterial);
        wall1.position.set(0, 2.5, -15);
        this.scene.add(wall1);

        const wall2 = new THREE.Mesh(new THREE.BoxGeometry(30, 5, 0.5), wallMaterial);
        wall2.position.set(0, 2.5, 15);
        this.scene.add(wall2);

        const wall3 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 30), wallMaterial);
        wall3.position.set(-15, 2.5, 0);
        this.scene.add(wall3);

        const wall4 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 5, 30), wallMaterial);
        wall4.position.set(15, 2.5, 0);
        this.scene.add(wall4);

        // Console (observable)
        const console = new THREE.Mesh(
            new THREE.BoxGeometry(2, 1, 3),
            new THREE.MeshStandardMaterial({ color: 0x444444 })
        );
        console.position.set(0, 1, -12);
        console.userData = { interactable: true, type: 'observable', name: 'Ship Console' };
        this.scene.add(console);
        this.observables.push(console);
    }

    generateVoid() {
        // Minimal platform in infinite void
        const platform = new THREE.Mesh(
            new THREE.CircleGeometry(5, 32),
            new THREE.MeshStandardMaterial({ color: 0x111111 })
        );
        platform.rotation.x = -Math.PI / 2;
        this.scene.add(platform);

        // Single geometric object to observe
        const shape = new THREE.Mesh(
            new THREE.IcosahedronGeometry(1, 0),
            new THREE.MeshStandardMaterial({ 
                color: 0x4444ff,
                wireframe: true 
            })
        );
        shape.position.set(0, 2, -3);
        shape.userData = { interactable: true, type: 'observable', name: 'The Form' };
        this.scene.add(shape);
        this.observables.push(shape);
    }

    generateApartment() {
        // Floor
        const floor = new THREE.Mesh(
            new THREE.PlaneGeometry(20, 20),
            new THREE.MeshStandardMaterial({ color: 0x3a3a3a })
        );
        floor.rotation.x = -Math.PI / 2;
        this.scene.add(floor);

        // Walls
        const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x4a4a4a });

        const wall1 = new THREE.Mesh(new THREE.BoxGeometry(20, 4, 0.3), wallMaterial);
        wall1.position.set(0, 2, -10);
        this.scene.add(wall1);

        const wall2 = new THREE.Mesh(new THREE.BoxGeometry(20, 4, 0.3), wallMaterial);
        wall2.position.set(0, 2, 10);
        this.scene.add(wall2);

        const wall3 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 20), wallMaterial);
        wall3.position.set(-10, 2, 0);
        this.scene.add(wall3);

        const wall4 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 20), wallMaterial);
        wall4.position.set(10, 2, 0);
        this.scene.add(wall4);

        // Window (observable)
        const window = new THREE.Mesh(
            new THREE.PlaneGeometry(4, 3),
            new THREE.MeshBasicMaterial({ color: 0x88aaff })
        );
        window.position.set(0, 2.5, -9.9);
        window.userData = { interactable: true, type: 'observable', name: 'Window' };
        this.scene.add(window);
        this.observables.push(window);
    }

    generateSky() {
        // Skybox with stars
        const starGeometry = new THREE.BufferGeometry();
        const starVertices = [];

        for (let i = 0; i < 1000; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            const r = 100;

            starVertices.push(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
        }

        starGeometry.setAttribute('position', 
            new THREE.Float32BufferAttribute(starVertices, 3));

        const starMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.5
        });

        this.stars = new THREE.Points(starGeometry, starMaterial);
        this.scene.add(this.stars);
    }

    observe(object) {
        this.observationCount++;
        // The more you observe, the more reality costs
    }

    updateErosion(score) {
        this.erosionLevel = score / 100;

        // Degrade stars
        if (this.stars) {
            this.stars.material.opacity = 1 - this.erosionLevel * 0.7;
            this.stars.material.transparent = true;

            // Stars drift
            this.stars.rotation.y += this.erosionLevel * 0.001;
        }

        // Simplify observables
        this.observables.forEach(obj => {
            if (this.erosionLevel > 0.5) {
                obj.material.wireframe = true;
            }
            if (this.erosionLevel > 0.8) {
                obj.scale.lerp(new THREE.Vector3(0.1, 0.1, 0.1), 0.01);
            }
        });
    }

    clampPosition(position) {
        const bounds = 15;
        position.x = Math.max(-bounds, Math.min(bounds, position.x));
        position.z = Math.max(-bounds, Math.min(bounds, position.z));
    }
}
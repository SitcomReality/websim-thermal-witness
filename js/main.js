import * as THREE from 'three';
import { PointerLockControls } from 'three/addons/controls/PointerLockControls.js';
import { FluctuationScore } from './fluctuationScore.js';
import { IdentityGenerator } from './identityGenerator.js';
import { World } from './world.js';
import { NPCSystem } from './npcSystem.js';
import { JournalSystem } from './journalSystem.js';
import { ErosionEffects } from './erosionEffects.js';
import { GameOver } from './gameOver.js';

class ThermalWitness {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.awakening = document.getElementById('awakening-screen');
        this.hud = document.getElementById('hud');
        
        this.setupRenderer();
        this.setupCamera();
        this.setupScene();
        
        this.fluctuationScore = new FluctuationScore();
        this.identityGenerator = new IdentityGenerator();
        this.erosionEffects = new ErosionEffects(this.scene, this.camera);
        this.gameOver = new GameOver();
        
        this.world = null;
        this.npcSystem = null;
        this.journalSystem = null;
        this.controls = null;
        
        this.clock = new THREE.Clock();
        this.isPlaying = false;
        this.moveState = { forward: false, backward: false, left: false, right: false };
        
        this.setupAwakening();
    }
    
    setupRenderer() {
        this.renderer = new THREE.WebGLRenderer({ 
            canvas: this.canvas,
            antialias: false 
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    }
    
    setupCamera() {
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 1.6, 0);
    }
    
    setupScene() {
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x000000, 10, 50);
        
        // Minimal lighting
        const ambientLight = new THREE.AmbientLight(0x404040, 1);
        this.scene.add(ambientLight);
        
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
        dirLight.position.set(5, 10, 5);
        this.scene.add(dirLight);
    }
    
    async setupAwakening() {
        const identity = await this.identityGenerator.generate();
        
        document.getElementById('identity-text').innerHTML = `
            <p><strong>You are:</strong> ${identity.role}</p>
            <p><strong>Location:</strong> ${identity.location}</p>
            <p><strong>Era:</strong> ${identity.era}</p>
        `;
        
        document.getElementById('starting-memory').innerHTML = `
            <p style="margin-top: 30px; font-style: italic; opacity: 0.5;">
                ${identity.memory}
            </p>
        `;
        
        // Set initial fluctuation score based on complexity
        this.fluctuationScore.setInitial(identity.complexity);
        
        document.getElementById('begin-btn').onclick = () => {
            this.startGame(identity);
        };
    }
    
    async startGame(identity) {
        this.awakening.classList.remove('active');
        this.hud.classList.remove('hidden');
        
        // Initialize world
        this.world = new World(this.scene, identity.scenario);
        await this.world.generate();
        
        // Initialize systems
        this.npcSystem = new NPCSystem(this.scene, this.world, identity);
        this.journalSystem = new JournalSystem(identity);
        
        // Setup controls
        this.controls = new PointerLockControls(this.camera, document.body);
        
        document.body.addEventListener('click', () => {
            if (!this.isPlaying && !document.querySelector('.screen.active')) {
                this.controls.lock();
            }
        });
        
        this.controls.addEventListener('lock', () => {
            this.isPlaying = true;
        });
        
        this.controls.addEventListener('unlock', () => {
            this.isPlaying = false;
        });
        
        this.setupControls();
        this.setupInteractions();
        
        // Start game loop
        this.animate();
        
        // Click to start
        this.controls.lock();
    }
    
    setupControls() {
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'KeyW': this.moveState.forward = true; break;
                case 'KeyS': this.moveState.backward = true; break;
                case 'KeyA': this.moveState.left = true; break;
                case 'KeyD': this.moveState.right = true; break;
                case 'KeyJ': this.journalSystem.open(); break;
                case 'Escape': 
                    if (document.querySelector('.screen.active')) {
                        this.closeAllScreens();
                    }
                    break;
            }
        });
        
        document.addEventListener('keyup', (e) => {
            switch(e.code) {
                case 'KeyW': this.moveState.forward = false; break;
                case 'KeyS': this.moveState.backward = false; break;
                case 'KeyA': this.moveState.left = false; break;
                case 'KeyD': this.moveState.right = false; break;
            }
        });
    }
    
    setupInteractions() {
        // Raycaster for interaction
        this.raycaster = new THREE.Raycaster();
        this.raycaster.far = 3;
        
        document.addEventListener('click', () => {
            if (!this.isPlaying) return;
            
            const interactable = this.checkInteraction();
            if (interactable) {
                this.handleInteraction(interactable);
            }
        });
    }
    
    checkInteraction() {
        this.raycaster.setFromCamera(new THREE.Vector2(0, 0), this.camera);
        const intersects = this.raycaster.intersectObjects(this.scene.children, true);
        
        if (intersects.length > 0) {
            const object = intersects[0].object;
            if (object.userData.interactable) {
                return object;
            }
        }
        return null;
    }
    
    handleInteraction(object) {
        const type = object.userData.type;
        
        // Each interaction increases fluctuation score
        this.fluctuationScore.increase(2);
        
        if (type === 'npc') {
            this.npcSystem.startDialogue(object.userData.npcId);
        } else if (type === 'observable') {
            this.world.observe(object);
            this.fluctuationScore.increase(5);
        }
    }
    
    closeAllScreens() {
        document.querySelectorAll('.screen').forEach(screen => {
            screen.classList.remove('active');
        });
    }
    
    updateMovement(delta) {
        if (!this.controls.isLocked) return;
        
        const speed = 5 * delta;
        const direction = new THREE.Vector3();
        
        this.camera.getWorldDirection(direction);
        direction.y = 0;
        direction.normalize();
        
        const right = new THREE.Vector3();
        right.crossVectors(direction, new THREE.Vector3(0, 1, 0));
        
        if (this.moveState.forward) {
            this.camera.position.addScaledVector(direction, speed);
        }
        if (this.moveState.backward) {
            this.camera.position.addScaledVector(direction, -speed);
        }
        if (this.moveState.left) {
            this.camera.position.addScaledVector(right, -speed);
        }
        if (this.moveState.right) {
            this.camera.position.addScaledVector(right, speed);
        }
        
        // Clamp to world bounds
        this.camera.position.y = 1.6;
        this.world?.clampPosition(this.camera.position);
    }
    
    updateInteractionPrompt() {
        const interactable = this.checkInteraction();
        const prompt = document.getElementById('interaction-prompt');
        
        if (interactable) {
            const type = interactable.userData.type;
            if (type === 'npc') {
                prompt.textContent = 'Click to speak';
            } else if (type === 'observable') {
                prompt.textContent = 'Click to observe';
            }
        } else {
            prompt.textContent = '';
        }
    }
    
    update(delta) {
        if (!this.isPlaying) return;
        
        this.updateMovement(delta);
        this.updateInteractionPrompt();
        
        // Update fluctuation score (passive decay and observation costs)
        this.fluctuationScore.update(delta);
        
        // Update erosion effects based on score
        const score = this.fluctuationScore.get();
        this.erosionEffects.update(score, delta);
        this.world?.updateErosion(score);
        this.npcSystem?.updateErosion(score);
        
        // Check for game over
        if (score >= 100) {
            this.endGame();
        }
        
        // Update warning
        const warning = document.getElementById('erosion-warning');
        if (score > 60) {
            warning.classList.remove('hidden');
            warning.textContent = 'Reality fracturing...';
        } else if (score > 80) {
            warning.textContent = 'Collapse imminent...';
        } else {
            warning.classList.add('hidden');
        }
    }
    
    endGame() {
        this.isPlaying = false;
        this.controls.unlock();
        
        const stats = {
            duration: this.clock.getElapsedTime(),
            finalScore: this.fluctuationScore.get(),
            observations: this.world.observationCount,
            conversations: this.npcSystem.conversationCount
        };
        
        this.gameOver.show(stats);
        
        document.getElementById('restart-btn').onclick = () => {
            location.reload();
        };
    }
    
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        this.update(delta);
        
        this.renderer.render(this.scene, this.camera);
    }
}

// Start the game
new ThermalWitness();
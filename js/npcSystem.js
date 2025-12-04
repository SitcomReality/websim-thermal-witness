import * as THREE from 'three';

export class NPCSystem {
    constructor(scene, world, identity) {
        this.scene = scene;
        this.world = world;
        this.identity = identity;
        this.npcs = [];
        this.conversationCount = 0;
        this.currentDialogue = null;
        
        this.spawnNPCs();
    }
    
    spawnNPCs() {
        // Spawn 1-3 NPCs based on scenario
        const npcCount = Math.floor(Math.random() * 2) + 1;
        
        for (let i = 0; i < npcCount; i++) {
            this.createNPC(i);
        }
    }
    
    createNPC(id) {
        // Simple representation
        const npc = new THREE.Group();
        
        const body = new THREE.Mesh(
            new THREE.CapsuleGeometry(0.3, 1, 4, 8),
            new THREE.MeshStandardMaterial({ color: 0x8888aa })
        );
        body.position.y = 1;
        npc.add(body);
        
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.3, 8, 8),
            new THREE.MeshStandardMaterial({ color: 0xffddcc })
        );
        head.position.y = 1.8;
        npc.add(head);
        
        npc.position.set(
            (Math.random() - 0.5) * 10,
            0,
            (Math.random() - 0.5) * 10
        );
        
        npc.userData = {
            interactable: true,
            type: 'npc',
            npcId: id
        };
        
        this.scene.add(npc);
        
        this.npcs.push({
            id,
            object: npc,
            name: this.generateName(),
            memories: this.generateMemories(),
            coherence: 1.0,
            conversationHistory: []
        });
    }
    
    generateName() {
        const names = ['Sam', 'Alex', 'Morgan', 'Jordan', 'Casey', 'Riley'];
        return names[Math.floor(Math.random() * names.length)];
    }
    
    generateMemories() {
        return [
            'We worked together yesterday',
            'You helped me with the equipment',
            'Remember when we first met?',
            'The weather has been strange lately'
        ];
    }
    
    async startDialogue(npcId) {
        const npc = this.npcs.find(n => n.id === npcId);
        if (!npc) return;
        
        this.conversationCount++;
        this.currentDialogue = npc;
        
        const screen = document.getElementById('dialogue-screen');
        const nameEl = document.getElementById('npc-name');
        const textEl = document.getElementById('dialogue-text');
        const optionsEl = document.getElementById('dialogue-options');
        
        screen.classList.add('active');
        
        // Degrade name based on coherence
        nameEl.textContent = npc.coherence > 0.5 ? npc.name : '???';
        
        // Generate dialogue
        const greeting = npc.coherence > 0.7 
            ? `Oh, it's you! ${npc.memories[0]}.`
            : npc.coherence > 0.4
                ? `You... I know you, don't I?`
                : `Who... what...?`;
        
        textEl.textContent = greeting;
        
        // Options
        optionsEl.innerHTML = '';
        
        const options = [
            { text: 'Ask about their memories', action: 'memories' },
            { text: 'Ask who they are', action: 'identity' },
            { text: 'Leave', action: 'leave' }
        ];
        
        options.forEach(opt => {
            const btn = document.createElement('button');
            btn.textContent = opt.text;
            btn.onclick = () => this.handleDialogueChoice(opt.action, textEl);
            optionsEl.appendChild(btn);
        });
    }
    
    async handleDialogueChoice(action, textEl) {
        const npc = this.currentDialogue;
        
        if (action === 'leave') {
            document.getElementById('dialogue-screen').classList.remove('active');
            return;
        }
        
        if (action === 'memories') {
            if (npc.coherence > 0.6) {
                textEl.textContent = npc.memories[Math.floor(Math.random() * npc.memories.length)];
            } else {
                textEl.textContent = 'I... I can\'t remember. Why can\'t I remember?';
            }
        } else if (action === 'identity') {
            if (npc.coherence > 0.5) {
                textEl.textContent = `I'm ${npc.name}. You know that... don't you?`;
            } else {
                textEl.textContent = 'I don\'t... I don\'t know who I am anymore.';
            }
        }
    }
    
    updateErosion(score) {
        const erosionLevel = score / 100;
        
        this.npcs.forEach(npc => {
            npc.coherence = Math.max(0, 1 - erosionLevel * 1.5);
            
            // Visual degradation
            if (npc.coherence < 0.5) {
                npc.object.children.forEach(mesh => {
                    mesh.material.wireframe = true;
                    mesh.material.opacity = npc.coherence;
                    mesh.material.transparent = true;
                });
            }
            
            // Delete NPCs at extreme erosion
            if (erosionLevel > 0.9 && Math.random() < 0.01) {
                this.scene.remove(npc.object);
            }
        });
    }
}
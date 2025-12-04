export class ErosionEffects {
    constructor(scene, camera) {
        this.scene = scene;
        this.camera = camera;
    }

    update(score, delta) {
        const erosionLevel = score / 100;

        // Fog intensity
        if (this.scene.fog) {
            this.scene.fog.near = 10 * (1 - erosionLevel);
            this.scene.fog.far = 50 * (1 - erosionLevel * 0.8);
        }

        // Camera effects at high erosion
        if (erosionLevel > 0.7) {
            this.camera.fov = 75 + erosionLevel * 30;
            this.camera.updateProjectionMatrix();
        }

        // Reality glitches
        if (erosionLevel > 0.8 && Math.random() < 0.01) {
            this.glitch();
        }
    }

    glitch() {
        const originalPos = this.camera.position.clone();
        this.camera.position.x += (Math.random() - 0.5) * 0.1;
        this.camera.position.y += (Math.random() - 0.5) * 0.1;

        setTimeout(() => {
            this.camera.position.copy(originalPos);
        }, 50);
    }
}
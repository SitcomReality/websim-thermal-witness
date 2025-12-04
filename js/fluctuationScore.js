export class FluctuationScore {
    constructor() {
        this.score = 0;
        this.maxScore = 100;
        this.passiveIncreaseRate = 0.5; // Score increases just by existing
    }

    setInitial(complexity) {
        // More complex identities start with higher scores
        this.score = complexity * 20;
    }

    increase(amount) {
        this.score = Math.min(this.maxScore, this.score + amount);
    }

    decrease(amount) {
        this.score = Math.max(0, this.score - amount);
    }

    update(delta) {
        // Reality costs energy just to maintain
        this.increase(this.passiveIncreaseRate * delta);
    }

    get() {
        return this.score;
    }

    getNormalized() {
        return this.score / this.maxScore;
    }
}
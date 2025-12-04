export class IdentityGenerator {
    constructor() {
        this.scenarios = [
            {
                role: 'Lighthouse Keeper',
                location: 'Remote island during a storm',
                era: '19th Century',
                scenario: 'lighthouse',
                complexity: 0.3,
                memories: [
                    'You remember the sound of waves against rock for as long as you can remember.',
                    'Your father kept this light before you. His father before him.',
                    'The last supply ship was three months ago. Or was it four?'
                ]
            },
            {
                role: 'Research Scientist',
                location: 'Generation ship "Endurance"',
                era: 'Year 2,341,087 of voyage',
                scenario: 'ship',
                complexity: 0.7,
                memories: [
                    'You were born on this ship. So were your parents. So were theirs.',
                    'The original mission logs are degraded. Earth is a myth.',
                    'You maintain equipment no one understands anymore.'
                ]
            },
            {
                role: 'Post-human Mind',
                location: 'Matrioshka brain orbiting Sagittarius A*',
                era: '10^15 years after heat death',
                scenario: 'void',
                complexity: 0.9,
                memories: [
                    'You process thoughts across millions of years of subjective time.',
                    'The stars have long since gone dark.',
                    'You remember... something. Before the upload. But the memory is corrupted.'
                ]
            },
            {
                role: 'Office Worker',
                location: 'Apartment, Present Day Earth',
                era: '2024 CE',
                scenario: 'apartment',
                complexity: 0.5,
                memories: [
                    'You woke up this morning like any other day.',
                    'Coffee was cold. The news was on. Traffic was bad.',
                    'Everything is normal. Everything has always been normal.'
                ]
            }
        ];
    }

    async generate() {
        const scenario = this.scenarios[Math.floor(Math.random() * this.scenarios.length)];
        const memory = scenario.memories[Math.floor(Math.random() * scenario.memories.length)];

        return {
            ...scenario,
            memory
        };
    }
}
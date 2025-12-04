export class JournalSystem {
    constructor(identity) {
        this.identity = identity;
        this.entries = this.generateEntries();
        this.corruptionLevel = 0;
    }

    generateEntries() {
        const entries = [];
        const days = Math.floor(Math.random() * 20) + 5;

        for (let i = 0; i < days; i++) {
            entries.push({
                day: i + 1,
                text: this.generateEntryText(),
                corrupted: false
            });
        }

        return entries;
    }

    generateEntryText() {
        const texts = [
            'Another day much like the last.',
            'The equipment is functioning normally.',
            'I miss home, wherever that is.',
            'Sometimes I wonder if anyone else is out there.',
            'The routine keeps me sane.',
            'I had a strange dream last night.',
            'Nothing unusual to report.',
            'Time moves differently here.'
        ];

        return texts[Math.floor(Math.random() * texts.length)];
    }

    open() {
        const screen = document.getElementById('journal-screen');
        const entriesEl = document.getElementById('journal-entries');

        entriesEl.innerHTML = '';

        this.entries.forEach(entry => {
            const div = document.createElement('div');
            div.className = 'journal-entry' + (entry.corrupted ? ' corrupted' : '');
            div.innerHTML = `
                <strong>Day ${entry.day}</strong><br>
                ${entry.corrupted ? this.corruptText(entry.text) : entry.text}
            `;
            entriesEl.appendChild(div);
        });

        screen.classList.add('active');

        document.querySelector('.close-btn').onclick = () => {
            screen.classList.remove('active');
        };
    }

    corruptText(text) {
        const chars = text.split('');
        return chars.map(c => Math.random() < 0.3 ? '█' : c).join('');
    }

    updateCorruption(score) {
        this.corruptionLevel = score / 100;

        this.entries.forEach(entry => {
            if (Math.random() < this.corruptionLevel * 0.1) {
                entry.corrupted = true;
            }
        });
    }
}
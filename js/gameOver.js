export class GameOver {
    show(stats) {
        const screen = document.getElementById('gameover-screen');
        const textEl = document.getElementById('gameover-text');
        const statsEl = document.getElementById('statistics');

        const messages = [
            `You were a ${Math.floor(stats.duration)}-second fluctuation containing 10^${Math.floor(Math.random() * 30 + 50)} particles.\nThe real universe is 10^${Math.floor(Math.random() * 500 + 500)} years old and completely empty.`,
            
            `There were 10^${Math.floor(Math.random() * 10000 + 1000)} copies of you that only thought "I exist" for one Planck time.\nYou were the extravagantly unlikely one that got ${Math.floor(stats.duration)} seconds.`,

            `Everything you ever loved was cheaper to delete than to keep.`,

            `You tried to prove you were real by observing ${stats.observations} things and having ${stats.conversations} conversations.\nQuantum mechanics was unimpressed.`,

            `In the true vacuum, a Boltzmann brain that thinks it has memories is infinitely more probable than one that actually does.\nYou were the former.`
        ];

        textEl.textContent = messages[Math.floor(Math.random() * messages.length)];

        statsEl.innerHTML = `
            Duration: ${Math.floor(stats.duration)} seconds<br>
            Observations: ${stats.observations}<br>
            Conversations: ${stats.conversations}<br>
            Final Score: ${Math.floor(stats.finalScore)}/100
        `;

        screen.classList.add('active');
    }
}
// Apply saved theme as early as possible (default light, remembers choice)
(function () {
    try {
        if (localStorage.getItem('theme') === 'dark') {
            document.body.classList.add('dark');
        }
    } catch (e) {}
    document.documentElement.classList.remove('pre-dark');
})();

// Set current year in footer
document.addEventListener('DOMContentLoaded', () => {
    // Update copyright year
    const currentYearElement = document.getElementById('current-year');
    if (currentYearElement) {
        currentYearElement.textContent = new Date().getFullYear();
    }

    // Dark-mode toggle: the label names the mode you switch to
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        const render = () => { themeToggle.textContent = document.body.classList.contains('dark') ? 'Light' : 'Dark'; };
        render();
        themeToggle.addEventListener('click', () => {
            const isDark = document.body.classList.toggle('dark');
            try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (e) {}
            render();
        });
    }

    // GitHub contributions per week (homepage only)
    const weeksEl = document.getElementById('weeks');
    if (weeksEl) {
        const sumEl = document.getElementById('sum');
        fetch('https://github-contributions-api.jogruber.de/v4/brondijkxyz?y=last')
            .then(r => r.ok ? r.json() : Promise.reject(r.status))
            .then(({ contributions }) => {
                const weeks = [];
                contributions.forEach((d, i) => { const w = Math.floor(i / 7); weeks[w] = (weeks[w] || 0) + d.count; });
                const max = Math.max(...weeks, 1);
                weeksEl.replaceChildren(...weeks.map(n => {
                    const bar = document.createElement('i');
                    bar.style.height = n / max * 100 + '%';
                    return bar;
                }));
                sumEl.textContent = weeks.reduce((a, b) => a + b, 0).toLocaleString('en') + ' contributions in the last year, per week.';
            })
            .catch(() => { weeksEl.style.display = 'none'; sumEl.textContent = 'The chart didn’t load.'; });
    }
});

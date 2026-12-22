/** Enregistre les interactions de navigation déclaratives communes. */
export function bindNavigationEvents(showScreen) {
    document.querySelectorAll('[data-goto]').forEach(button => {
        button.addEventListener('click', () => showScreen(button.dataset.goto));
    });
}

function resizeChatBox() {
    const chatBox = document.getElementById('chat-messages');
    if (!chatBox) return;

    const rect = chatBox.getBoundingClientRect();
    const top = rect.top + window.scrollY;

    const footer = document.querySelector('footer');
    const footerHeight = footer ? footer.getBoundingClientRect().height : 0;

    const form = document.getElementById('chat-form');
    const formHeight = form ? form.getBoundingClientRect().height : 0;

    const gap = parseFloat(getComputedStyle(chatBox).marginBottom) || 0;

    const main = chatBox.closest('main');
    const bottomPadding = main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0;

    const available = window.innerHeight - top - footerHeight - formHeight - gap - bottomPadding;
    chatBox.style.height = Math.max(available, 200) + 'px';
}

window.addEventListener('load', resizeChatBox);
window.addEventListener('resize', resizeChatBox);
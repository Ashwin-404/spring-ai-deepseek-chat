
const API = '/api/chat';

// Generate a valid conversation ID (maximum 36 characters)
let conversationId = localStorage.getItem('deepseekConversationId');

if (!conversationId || conversationId.length > 36) {
    conversationId = crypto.randomUUID();
    localStorage.setItem('deepseekConversationId', conversationId);
}

const welcome = document.getElementById('welcome');
const messages = document.getElementById('messages');
const form = document.getElementById('chatForm');
const input = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const roleSelect = document.getElementById('roleSelect');
const conversationLabel = document.getElementById('conversationLabel');

conversationLabel.textContent = conversationId;

function showChat() {
    welcome.style.display = 'none';
    messages.classList.add('active');
}

function addMessage(role, content) {
    showChat();

    const item = document.createElement('article');
    item.className = `message ${role === 'user' ? 'user' : 'assistant'}`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = role === 'user' ? 'You' : '✦';

    const body = document.createElement('div');
    body.className = 'message-body';

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    meta.textContent = role === 'user' ? 'YOU' : 'DEEPSEEK AI';

    const text = document.createElement('div');
    text.className = 'message-text';
    text.textContent = content;

    body.append(meta, text);
    item.append(avatar, body);

    messages.append(item);
    messages.scrollTop = messages.scrollHeight;

    return item;
}

async function loadHistory() {
    try {
        const response = await fetch(
            `${API}/${encodeURIComponent(conversationId)}/history`
        );

        if (!response.ok) return;

        const data = await response.json();

        if (Array.isArray(data.messages) && data.messages.length) {
            data.messages.forEach(message => {
                const role =
                    message.role.toLowerCase() === 'user'
                        ? 'user'
                        : 'assistant';

                addMessage(role, message.content);
            });
        }
    } catch (error) {
        console.warn('Could not load conversation history:', error);
    }
}

// Send message to AI
form.addEventListener('submit', async event => {
    event.preventDefault();

    const message = input.value.trim();

    if (!message || sendBtn.disabled) return;

    addMessage('user', message);

    input.value = '';
    input.style.height = 'auto';
    sendBtn.disabled = true;

    const waiting = addMessage('assistant', 'Thinking…');
    waiting.querySelector('.message-text').classList.add('typing');

    try {
        const response = await fetch(API, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                conversationId,
                role: roleSelect.value,
                message
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                data.detail ||
                data.message ||
                data.error ||
                `Request failed (${response.status})`
            );
        }

        waiting.querySelector('.message-text').classList.remove('typing');

        waiting.querySelector('.message-text').textContent =
            data.answer || 'The AI returned an empty response.';

    } catch (error) {
        waiting.querySelector('.message-text').classList.remove('typing');

        waiting.querySelector('.message-text').textContent =
            `Sorry, something went wrong: ${error.message}. Check that Spring Boot and Ollama are running.`;

    } finally {
        sendBtn.disabled = false;
        input.focus();
        messages.scrollTop = messages.scrollHeight;
    }
});

// Automatically resize message input
input.addEventListener('input', () => {
    input.style.height = 'auto';
    input.style.height = `${Math.min(input.scrollHeight, 150)}px`;
});

// Enter to send, Shift + Enter for a new line
input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        form.requestSubmit();
    }
});

// Suggested prompts
document.querySelectorAll('.suggestion').forEach(button => {
    button.addEventListener('click', () => {
        input.value = button.dataset.prompt;
        input.focus();
        form.requestSubmit();
    });
});

// Start a new conversation
document.getElementById('newChatBtn').addEventListener('click', () => {
    const newId = crypto.randomUUID();

    localStorage.setItem('deepseekConversationId', newId);

    window.location.reload();
});

// Clear current conversation
document.getElementById('clearBtn').addEventListener('click', async () => {
    if (!confirm('Clear the messages in this conversation?')) return;

    try {
        const response = await fetch(
            `${API}/${encodeURIComponent(conversationId)}`,
            { method: 'DELETE' }
        );

        if (!response.ok) {
            throw new Error(`Request failed (${response.status})`);
        }

        messages.replaceChildren();
        messages.classList.remove('active');
        welcome.style.display = '';

    } catch (error) {
        alert(`Could not clear conversation: ${error.message}`);
    }
});

// Load existing conversation history
loadHistory();

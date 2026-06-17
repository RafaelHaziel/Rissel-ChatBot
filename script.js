document.addEventListener('DOMContentLoaded', () => {
    
    const chatForm = document.getElementById('chatForm');
    const userInput = document.getElementById('userInput');
    const chatBox = document.getElementById('chatBox');
    const statusElement = document.querySelector('.status-online');

    async function checkServerStatus() {
        try {
            const response = await fetch('http://127.0.0.1:5000/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: "" })
            });

            if (response.status === 400 || response.ok) {
                statusElement.classList.remove('status-offline');
                statusElement.innerHTML = 'ONLINE';
            }
        } catch (error) {
            statusElement.classList.add('status-offline');
            statusElement.innerHTML = 'OFFLINE';
        }
    }

    checkServerStatus();
    setInterval(checkServerStatus, 5000);

    function appendMessage(text, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);
        
        let formattedText = text.replace(/\n/g, '<br>');
        
        formattedText = formattedText.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedText = formattedText.replace(/\*/g, '');

        const termosImportantes = [
            "Teclado Mecânico Whisperkey", "Mouse Gamer Sphinx", "Headset EchoPulse", "Mousepad Gamer Flow",
            "Rissel", "Rissel Gaming", "DPI",
            "R\\$\\s?\\d+(?:,\\d{2})?", "1 ano de garantia", "6 meses de garantia",
            "Garantia de 1 ano", "Garantia de 6 meses", "Frete:", "Grátis", "Pix", "Cartão"
        ];

        termosImportantes.forEach(termo => {
            const regex = new RegExp(`(${termo})`, 'gi');
            formattedText = formattedText.replace(regex, '<strong>$1</strong>');
        });
        
        messageDiv.innerHTML = formattedText;
        chatBox.appendChild(messageDiv);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const message = userInput.value.trim();
        if (!message) return;

        appendMessage(message, 'user');
        userInput.value = '';

        const typingDiv = document.createElement('div');
        typingDiv.classList.add('message', 'bot-message', 'typing');
        typingDiv.innerText = "Digitando...";
        chatBox.appendChild(typingDiv);
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            const response = await fetch('http://127.0.0.1:5000/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: message })
            });

            const data = await response.json();
            chatBox.removeChild(typingDiv);
            appendMessage(data.response, 'bot');

        } catch (error) {
            chatBox.removeChild(typingDiv);
            appendMessage("Erro ao conectar com o servidor. O backend está rodando?", "bot");
            console.error("Erro:", error);
            checkServerStatus();
        }
    });

});
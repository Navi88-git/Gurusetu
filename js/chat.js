document.addEventListener("DOMContentLoaded", function () {

    const mentorList = document.querySelectorAll("#mentorList li");
    const chatHeader = document.getElementById("chatWith");
    const chatMessages = document.getElementById("chatMessages");
    const messageInput = document.getElementById("messageInput");
    const sendBtn = document.getElementById("sendBtn");

    let currentMentor = null;

    function loadMessages() {

        chatMessages.innerHTML = "";

        if (!currentMentor) return;

        const allChats = JSON.parse(localStorage.getItem("guruChats")) || {};
        const messages = allChats[currentMentor] || [];

        messages.forEach(msg => {
            const msgDiv = document.createElement("div");
            msgDiv.classList.add("message", msg.type);
            msgDiv.textContent = msg.text;
            chatMessages.appendChild(msgDiv);
        });

        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    mentorList.forEach(mentor => {
        mentor.addEventListener("click", function () {
            currentMentor = this.getAttribute("data-mentor");
            chatHeader.textContent = currentMentor;
            loadMessages();
        });
    });

    sendBtn.addEventListener("click", function () {

        if (!currentMentor) {
            alert("Select a mentor first.");
            return;
        }

        const text = messageInput.value.trim();
        if (!text) return;

        const allChats = JSON.parse(localStorage.getItem("guruChats")) || {};

        if (!allChats[currentMentor]) {
            allChats[currentMentor] = [];
        }

        allChats[currentMentor].push({
            text: text,
            type: "sent"
        });

        // Simulated mentor reply
        setTimeout(() => {
            allChats[currentMentor].push({
                text: "Thanks for your message! I will get back to you.",
                type: "received"
            });

            localStorage.setItem("guruChats", JSON.stringify(allChats));
            loadMessages();
        }, 800);

        localStorage.setItem("guruChats", JSON.stringify(allChats));

        messageInput.value = "";
        loadMessages();
    });

});

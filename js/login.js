document.addEventListener("DOMContentLoaded", function() {
    const user = localStorage.getItem("guruUser");

    if (user) {
        window.location.href = "dashboard.html";
    }
});

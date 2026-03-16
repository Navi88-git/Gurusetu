document.addEventListener("DOMContentLoaded", function() {

    const user = JSON.parse(localStorage.getItem("guruUser"));

    if (!user) {
        window.location.href = "login.html";
        return;
    }

    document.getElementById("welcomeText").innerText = "Welcome, " + user.name;

    if (user.role === "student") {
        document.getElementById("studentSection").style.display = "block";
    } else {
        document.getElementById("mentorSection").style.display = "block";
    }

});


function logout() {
    localStorage.removeItem("guruUser");
    window.location.href = "login.html";
}

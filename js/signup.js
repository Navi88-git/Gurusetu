document.getElementById("signupForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const role = document.getElementById("role").value;

    if (password !== confirmPassword) {
        alert("Passwords do not match!");
        return;
    }

    const users = JSON.parse(localStorage.getItem("guruUsers")) || [];

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        alert("User already exists!");
        return;
    }

    const newUser = { name, email, password, role };

    users.push(newUser);

    localStorage.setItem("guruUsers", JSON.stringify(users));
    localStorage.setItem("guruUser", JSON.stringify(newUser));

    window.location.href = "dashboard.html";
});

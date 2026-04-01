const apiBaseUrl = "/api/students";

const studentForm = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const fullNameInput = document.getElementById("full_name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const departmentInput = document.getElementById("department");
const yearInput = document.getElementById("year");
const submitBtn = document.getElementById("submitBtn");
const formTitle = document.getElementById("formTitle");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const searchInput = document.getElementById("searchInput");
const studentTableBody = document.getElementById("studentTableBody");
const messageBox = document.getElementById("messageBox");
const studentDetailContent = document.getElementById("studentDetailContent");
const totalStudentsStat = document.getElementById("totalStudentsStat");
const departmentCountStat = document.getElementById("departmentCountStat");
const visibleStudentsStat = document.getElementById("visibleStudentsStat");
const resultsSummary = document.getElementById("resultsSummary");
const focusFormBtn = document.getElementById("focusFormBtn");
const focusTableBtn = document.getElementById("focusTableBtn");
const studentFormPanel = document.getElementById("studentFormPanel");
const studentTablePanel = document.getElementById("studentTablePanel");

let allStudents = [];


function renderEmptyDetails() {
    studentDetailContent.innerHTML = `
        <div class="detail-empty">
            Select <strong>View</strong> on a row to see the student profile, or submit the form to preview the newly saved record here.
        </div>
    `;
}


function showMessage(message, type = "success") {
    messageBox.textContent = message;
    messageBox.className = `message ${type}`;
}


function hideMessage() {
    messageBox.className = "message hidden";
    messageBox.textContent = "";
}


function resetForm() {
    studentForm.reset();
    studentIdInput.value = "";
    formTitle.textContent = "Add Student";
    submitBtn.textContent = "Add Student";
    cancelEditBtn.classList.add("hidden");
}


function getFormData() {
    return {
        full_name: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        department: departmentInput.value.trim(),
        year: yearInput.value.trim(),
    };
}


function updateStats(visibleStudents) {
    const departmentCount = new Set(allStudents.map((student) => student.department)).size;
    totalStudentsStat.textContent = allStudents.length;
    departmentCountStat.textContent = departmentCount;
    visibleStudentsStat.textContent = visibleStudents.length;

    const searchText = searchInput.value.trim();
    resultsSummary.textContent = searchText
        ? `${visibleStudents.length} result(s) found for "${searchText}".`
        : `${allStudents.length} student record(s) available.`;
}


function renderStudentDetails(student) {
    studentDetailContent.innerHTML = `
        <div class="detail-item"><strong>ID</strong>${student.id}</div>
        <div class="detail-item"><strong>Full Name</strong>${student.full_name}</div>
        <div class="detail-item"><strong>Email</strong>${student.email}</div>
        <div class="detail-item"><strong>Phone</strong>${student.phone}</div>
        <div class="detail-item"><strong>Department</strong>${student.department}</div>
        <div class="detail-item"><strong>Year</strong>${student.year}</div>
    `;
}


function renderStudents(students) {
    updateStats(students);

    if (!students.length) {
        studentTableBody.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">No students found.</td>
            </tr>
        `;
        return;
    }

    studentTableBody.innerHTML = students
        .map(
            (student) => `
                <tr>
                    <td>${student.id}</td>
                    <td><strong>${student.full_name}</strong></td>
                    <td>${student.email}</td>
                    <td>${student.phone}</td>
                    <td>${student.department}</td>
                    <td>${student.year}</td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view-btn" onclick="viewStudent(${student.id})">View</button>
                            <button class="action-btn edit-btn" onclick="startEdit(${student.id})">Edit</button>
                            <button class="action-btn delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
                        </div>
                    </td>
                </tr>
            `
        )
        .join("");
}


async function fetchStudents(search = "") {
    try {
        const requests = [
            fetch(`${apiBaseUrl}?search=${encodeURIComponent(search)}`),
            search ? fetch(apiBaseUrl) : null,
        ].filter(Boolean);

        const responses = await Promise.all(requests);
        const result = await responses[0].json();

        if (!responses[0].ok) {
            throw new Error(result.message || "Failed to fetch students.");
        }

        if (search && responses[1]) {
            const allStudentsResult = await responses[1].json();
            if (responses[1].ok) {
                allStudents = allStudentsResult.data;
            }
        } else {
            allStudents = result.data;
        }

        renderStudents(result.data);
    } catch (error) {
        renderStudents([]);
        showMessage(error.message, "error");
    }
}


async function viewStudent(studentId) {
    try {
        const response = await fetch(`${apiBaseUrl}/${studentId}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to fetch student details.");
        }

        renderStudentDetails(result.data);
    } catch (error) {
        showMessage(error.message, "error");
    }
}


async function createStudent(payload) {
    const response = await fetch(apiBaseUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    return response.json().then((result) => ({ response, result }));
}


async function updateStudent(studentId, payload) {
    const response = await fetch(`${apiBaseUrl}/${studentId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });

    return response.json().then((result) => ({ response, result }));
}


async function deleteStudent(studentId) {
    const confirmed = window.confirm("Are you sure you want to delete this student?");
    if (!confirmed) {
        return;
    }

    try {
        const response = await fetch(`${apiBaseUrl}/${studentId}`, {
            method: "DELETE",
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to delete student.");
        }

        showMessage(result.message, "success");
        fetchStudents(searchInput.value.trim());
        renderEmptyDetails();
    } catch (error) {
        showMessage(error.message, "error");
    }
}


async function startEdit(studentId) {
    try {
        const response = await fetch(`${apiBaseUrl}/${studentId}`);
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Failed to load student.");
        }

        const student = result.data;
        studentIdInput.value = student.id;
        fullNameInput.value = student.full_name;
        emailInput.value = student.email;
        phoneInput.value = student.phone;
        departmentInput.value = student.department;
        yearInput.value = student.year;

        formTitle.textContent = "Edit Student";
        submitBtn.textContent = "Update Student";
        cancelEditBtn.classList.remove("hidden");
        showMessage("Student loaded into the form for editing.", "success");
        studentFormPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
        showMessage(error.message, "error");
    }
}


studentForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideMessage();

    const payload = getFormData();
    const studentId = studentIdInput.value;

    try {
        const { response, result } = studentId
            ? await updateStudent(studentId, payload)
            : await createStudent(payload);

        if (!response.ok) {
            const validationMessage = result.errors
                ? Object.values(result.errors).join(" ")
                : result.message;
            throw new Error(validationMessage || "Something went wrong.");
        }

        showMessage(result.message, "success");
        resetForm();
        fetchStudents(searchInput.value.trim());
        renderStudentDetails(result.data);
    } catch (error) {
        showMessage(error.message, "error");
    }
});


cancelEditBtn.addEventListener("click", () => {
    resetForm();
    hideMessage();
});


searchInput.addEventListener("input", (event) => {
    fetchStudents(event.target.value.trim());
});


focusFormBtn.addEventListener("click", () => {
    studentFormPanel.scrollIntoView({ behavior: "smooth", block: "start" });
    fullNameInput.focus();
});


focusTableBtn.addEventListener("click", () => {
    studentTablePanel.scrollIntoView({ behavior: "smooth", block: "start" });
    searchInput.focus();
});


renderEmptyDetails();
fetchStudents();

window.viewStudent = viewStudent;
window.startEdit = startEdit;
window.deleteStudent = deleteStudent;

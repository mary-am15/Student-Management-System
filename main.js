
class Student {
    #grades;
    #attendance;

    constructor(name, grades, attendance) {
        if (name.trim() === "") {
            throw new Error("Please enter the student name.");
        }

        this.name = name.trim();
        this.grades = grades;
        this.attendance = attendance;
    }

    set grades(value) {
        if (!Array.isArray(value) || value.length !== 3) {
            throw new Error("Please enter all three grades.");
        }

        for (let grade of value) {
            if (grade === "" || !Number.isFinite(Number(grade)) ||
                Number(grade) < 0 || Number(grade) > 100) {
                throw new Error("Grades must be between 0 and 100.");
            }
        }

        this.#grades = value.map(Number);
    }

    get grades() {
        return [...this.#grades];
    }

    set attendance(value) {
        if (value === "" || !Number.isFinite(Number(value)) ||
            Number(value) < 0 || Number(value) > 100) {
            throw new Error("Attendance must be between 0 and 100.");
        }

        this.#attendance = Number(value);
    }

    get attendance() {
        return this.#attendance;
    }

    calculateAverage() {
        let total = this.#grades.reduce(function(sum, grade) {
            return sum + grade;
        }, 0);

        return total / this.#grades.length;
    }

    getGrade() {
        let average = this.calculateAverage();

        if (average >= 90) {
            return "A";
        } else if (average >= 80) {
            return "B";
        } else if (average >= 70) {
            return "C";
        } else if (average >= 60) {
            return "D";
        } else if (average >= 50) {
            return "E";
        } else {
            return "F";
        }
    }
}


// Students Array
let studentsList = [];


// Get HTML Elements
let studentName = document.getElementById("studentName");
let grade1 = document.getElementById("grade1");
let grade2 = document.getElementById("grade2");
let grade3 = document.getElementById("grade3");
let attendance = document.getElementById("attendance");

let addStudent = document.getElementById("addStudent");
let mercyBtn = document.getElementById("mercyBtn");

let errorMessage = document.getElementById("errorMessage");
let studentsContainer = document.getElementById("studentsContainer");
let reportContainer = document.getElementById("reportContainer");


// Add Student
addStudent.onclick = function() {
    errorMessage.hidden = true;

    try {
        let grades = [
            grade1.value,
            grade2.value,
            grade3.value
        ];

        let student = new Student(
            studentName.value,
            grades,
            attendance.value
        );

        studentsList.push(student);

        displayStudents();

        // Clear Inputs
        studentName.value = "";
        grade1.value = "";
        grade2.value = "";
        grade3.value = "";
        attendance.value = "";

        reportContainer.innerHTML = "";

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.hidden = false;
    }
};


// Display Students
function displayStudents() {
    studentsContainer.innerHTML = "";

    if (studentsList.length === 0) {
        studentsContainer.innerHTML =
            '<tr><td colspan="5" class="empty-row">No student records have been added yet.</td></tr>';
        return;
    }

    studentsList.forEach(function(student, index) {
        let row = document.createElement("tr");

        let numberCell = document.createElement("td");
        numberCell.textContent = index + 1;

        let nameCell = document.createElement("td");
        nameCell.textContent = student.name;

        let averageCell = document.createElement("td");
        averageCell.textContent = student.calculateAverage().toFixed(2);

        let gradeCell = document.createElement("td");
        let gradeBadge = document.createElement("span");
        gradeBadge.className = "grade-badge";
        gradeBadge.textContent = student.getGrade();
        gradeCell.appendChild(gradeBadge);

        let attendanceCell = document.createElement("td");
        attendanceCell.textContent = student.attendance + "%";

        row.appendChild(numberCell);
        row.appendChild(nameCell);
        row.appendChild(averageCell);
        row.appendChild(gradeCell);
        row.appendChild(attendanceCell);

        studentsContainer.appendChild(row);
    });
}


// Mercy Committee
mercyBtn.onclick = function() {

    if (studentsList.length === 0) {
        reportContainer.innerHTML =
            '<div class="report-box"><h3>No Student Records</h3><p>Please add students before activating the committee.</p></div>';
        return;
    }

    // Filter students with average between 40 and 49
    let weakStudents = studentsList.filter(function(student) {
        let average = student.calculateAverage();

        return average >= 40 && average <= 49;
    });

    // Add 5 marks to their average
    let updatedStudents = weakStudents.map(function(student) {
        return {
            name: student.name,
            oldAverage: student.calculateAverage(),
            newAverage: student.calculateAverage() + 5
        };
    });

    if (updatedStudents.length === 0) {
        reportContainer.innerHTML =
            '<div class="report-box"><h3>No Eligible Students</h3><p>No students have an average between 40 and 49.</p></div>';
        return;
    }

    // Calculate the new average
    let total = updatedStudents.reduce(function(sum, student) {
        return sum + student.newAverage;
    }, 0);

    let newOverallAverage = total / updatedStudents.length;

    let report = `
        <div class="report-box">
            <h3>Mercy Committee Report</h3>

            <p><strong>Eligible Students:</strong> ${updatedStudents.length}</p>
            <p><strong>New Overall Average:</strong> ${newOverallAverage.toFixed(2)}</p>

            <table class="report-table">
                <thead>
                    <tr>
                        <th>Student Name</th>
                        <th>Old Average</th>
                        <th>New Average</th>
                    </tr>
                </thead>

                <tbody>
    `;

    updatedStudents.forEach(function(student) {
        report += `
            <tr>
                <td>${escapeHTML(student.name)}</td>
                <td>${student.oldAverage.toFixed(2)}</td>
                <td>${student.newAverage.toFixed(2)}</td>
            </tr>
        `;
    });

    report += `
                </tbody>
            </table>
        </div>
    `;

    reportContainer.innerHTML = report;
};


// Prevent HTML code inside student names from being interpreted
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function(character) {
        let characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


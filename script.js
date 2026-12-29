```javascript
let topics = [];
let completedTopics = [];

const today = new Date();
today.setHours(0, 0, 0, 0);

document.getElementById("examDate").min =
    new Date().toISOString().split("T")[0];

function addTopic() {
    const div = document.createElement("div");
    div.className = "topic-row";

    div.innerHTML = `
        <input type="text" placeholder="Enter another topic">
        <button class="remove"
        onclick="this.parentElement.remove()">X</button>
    `;

    document.getElementById("topics").appendChild(div);
}

function generatePlan() {
    const examName =
        document.getElementById("examName").value || "My Exam";

    const examDateValue =
        document.getElementById("examDate").value;

    const buffer =
        parseInt(document.getElementById("buffer").value);

    if (!examDateValue) {
        alert("Please select your exam date!");
        return;
    }

    const examDate = new Date(examDateValue + "T00:00:00");

    const diff = Math.ceil(
        (examDate - today) / 86400000
    );

    if (diff < 1) {
        alert("Please select a future exam date!");
        return;
    }

    if (isNaN(buffer) || buffer < 0) {
        alert("Enter valid revision days!");
        return;
    }

    topics = [];

    document.querySelectorAll("#topics input").forEach(input => {
        if (input.value.trim()) {
            topics.push(input.value.trim());
        }
    });

    if (topics.length === 0) {
        alert("Please enter at least one topic!");
        return;
    }

    if (diff <= buffer) {
        alert("Not enough days for revision!");
        return;
    }

    const studyDays = diff - buffer;

    if (topics.length > studyDays) {
        alert("Not enough study days! Reduce topics or revision days.");
        return;
    }

    const schedule = document.getElementById("schedule");

    schedule.innerHTML = `<h3>${examName}</h3><br>`;

    let topicIndex = 0;

    for (let day = 0; day < diff; day++) {

        const currentDate = new Date(today);

        currentDate.setDate(today.getDate() + day);

        const dateText = currentDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );

        let content = "";
        let revisionClass = "";

        if (day < studyDays) {

            const remainingTopics = topics.length - topicIndex;
            const remainingDays = studyDays - day;

            const count = Math.ceil(
                remainingTopics / remainingDays
            );

            const assigned = topics.slice(
                topicIndex,
                topicIndex + count
            );

            topicIndex += count;

            content = assigned.map(topic => {

                const index = topics.indexOf(topic);

                return `
                    <label style="display:flex;gap:10px;align-items:center;margin:7px 0;">
                        <input type="checkbox"
                        class="task-check"
                        data-topic="${index}"
                        onchange="updateProgress()"
                        style="width:18px;">
                        ${topic}
                    </label>
                `;
            }).join("");

        } else {

            revisionClass = "revision";

            content = `
                <strong>🔄 Revision Day</strong>
                <p>Revise completed chapters and practice important questions.</p>
            `;
        }

        schedule.innerHTML += `
            <div class="day ${revisionClass}">
                <div style="width:100%">
                    <strong>Day ${day + 1} - ${dateText}</strong>
                    ${content}
                </div>
            </div>
        `;
    }

    schedule.innerHTML += `
        <div class="day" style="border-left:5px solid #22c55e">
            <div>
                <strong>🎯 EXAM DAY - ${examDate.toLocaleDateString("en-IN")}</strong>
                <p>Stay confident and do your best!</p>
            </div>
        </div>
    `;

    document.getElementById("days").innerText = diff;
    document.getElementById("total").innerText = topics.length;

    updateProgress();

    localStorage.setItem("examPlan", JSON.stringify({
        examName,
        examDateValue,
        buffer,
        topics
    }));
}

function updateProgress() {

    const checkboxes =
        document.querySelectorAll(".task-check");

    const total = checkboxes.length;

    const completed = document.querySelectorAll(
        ".task-check:checked"
    ).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("completed").innerText =
        completed;

    document.getElementById("progressBar").style.width =
        percentage + "%";

    document.getElementById("progressText").innerText =
        percentage + "% Completed";

    localStorage.setItem(
        "completedTasks",
        JSON.stringify(
            [...checkboxes].map(box => box.checked)
        )
    );
}

window.onload = function () {

    const saved = JSON.parse(
        localStorage.getItem("examPlan")
    );

    if (saved) {

        document.getElementById("examName").value =
            saved.examName;

        document.getElementById("examDate").value =
            saved.examDateValue;

        document.getElementById("buffer").value =
            saved.buffer;

        document.getElementById("topics").innerHTML = "";

        saved.topics.forEach(topic => {

            const div = document.createElement("div");
            div.className = "topic-row";

            const input = document.createElement("input");
            input.value = topic;

            const button = document.createElement("button");
            button.className = "remove";
            button.innerText = "X";

            button.onclick = () => div.remove();

            div.append(input, button);

            document.getElementById("topics").appendChild(div);
        });

        generatePlan();

        const savedChecks = JSON.parse(
            localStorage.getItem("completedTasks") || "[]"
        );

        document.querySelectorAll(".task-check").forEach(
            (box, index) => {
                box.checked = savedChecks[index] || false;
            }
        );

        updateProgress();
    }
};
```
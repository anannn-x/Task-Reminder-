let users = JSON.parse(localStorage.getItem("users")) || [];
let currentUser = localStorage.getItem("currentUser");
let filter = "all";

let notificationSettings = {
    sound: "assets/sound/notif.mp3",
    vibration: true
};

function hash(p){ return btoa(p); }

function showToast(msg){
    let t = document.getElementById("toast");
    t.innerText = msg;
    t.style.display = "block";

    playNotificationSound();
    vibrateDevice();

    setTimeout(()=>t.style.display="none",3000);
}

function playNotificationSound(){
    let audio = new Audio(notificationSettings.sound);
    audio.play().catch(()=>{});
}

function vibrateDevice(){
    if(notificationSettings.vibration && navigator.vibrate){
        navigator.vibrate([200,100,200]);
    }
}

function hideAll(){
    loginPage.style.display="none";
    inputPage.style.display="none";
    listPage.style.display="none";
}

function updateProfileUI(){
    document.querySelectorAll("#profileBar").forEach(b=>{
        b.style.display="block";
        b.innerText="👤 " + currentUser;
    });
}

if(currentUser){ showInputPage(); }

function showInputPage(){
    hideAll();
    inputPage.style.display="block";
    updateProfileUI();
}

function showListPage(){
    hideAll();
    listPage.style.display="block";
    updateProfileUI();
    displayTasks();
    checkNotifications();
}

function register(){
    let name = regName.value;
    let u = regUser.value;
    let p = hash(regPass.value);

    if(users.find(x=>x.username===u)) return showToast("Username sudah ada");

    users.push({username:u,password:p,name:name});
    localStorage.setItem("users",JSON.stringify(users));

    showToast("Berhasil daftar");
}

function login(){
    let u = loginUser.value;
    let p = hash(loginPass.value);

    let user = users.find(x=>x.username===u && x.password===p);

    if(user){
        localStorage.setItem("currentUser",u);
        currentUser=u;

        showInputPage();
        showToast("Login berhasil");

        vibrateDevice();
        checkNotifications();

    } else showToast("Login gagal");
}

function logout(){
    localStorage.removeItem("currentUser");
    location.reload();
}

function getTasks(){
    return JSON.parse(localStorage.getItem("tasks_"+currentUser)) || [];
}

function saveTasks(t){
    localStorage.setItem("tasks_"+currentUser, JSON.stringify(t));
}

function addTask(){
    let t = getTasks();
    if(!taskInput.value || !dateInput.value) return showToast("Isi semua data");

    t.push({name:taskInput.value,date:dateInput.value,done:false});
    saveTasks(t);

    taskInput.value="";
    dateInput.value="";

    showToast("Tugas ditambahkan");
}

function displayTasks(){
    let list = taskList;
    list.innerHTML="";

    let t = getTasks();
    let today = new Date();

    t.forEach((x,i)=>{
        if(filter==="done"&&!x.done) return;
        if(filter==="pending"&&x.done) return;

        let d = new Date(x.date);
        let diff = Math.ceil((d - today)/(1000*60*60*24));

        let badge = "";
        if(diff===0 && !x.done) badge = "<span class='badge today'>⚠ Hari Ini</span>";
        else if(diff===1 && !x.done) badge = "<span class='badge tomorrow'>⏰ Besok</span>";

        let div = document.createElement("div");
        div.className = "task" + (x.done ? " done" : "");

        div.innerHTML = `
        <b>${x.name}</b><br>
        <small>${x.date}</small><br>
        ${badge}<br>
        <button class="done-btn" onclick="done(${i})">Selesai</button>
        <button class="delete-btn" onclick="del(${i})">Hapus</button>
        `;

        list.appendChild(div);
    });
}

let notifiedTasks = {};

function checkNotifications(){
    let t = getTasks();
    let today = new Date();

    t.forEach(x=>{
        let d = new Date(x.date);
        let diff = Math.ceil((d - today)/(1000*60*60*24));

        let key = x.name + x.date;

        // Besok
        if(diff === 1 && !x.done && !notifiedTasks[key+"_1"]){
            showToast("⏰ Besok deadline: " + x.name);
            notifiedTasks[key+"_1"] = true;
        }

        // Hari ini
        if(diff === 0 && !x.done && !notifiedTasks[key+"_0"]){
            showToast("⚠ Hari ini deadline: " + x.name);
            notifiedTasks[key+"_0"] = true;
        }
    });
}

document.addEventListener("visibilitychange", () => {
    if(!document.hidden){
        checkNotifications();
    }
});

function done(i){
    let t = getTasks();
    t[i].done = true;
    saveTasks(t);
    displayTasks();
}

function del(i){
    let t = getTasks();
    t.splice(i,1);
    saveTasks(t);
    displayTasks();
}

function filterTasks(v){
    filter=v;
    displayTasks();
}

setInterval(() => {
    if(currentUser){
        checkNotifications();
    }
}, 10000);


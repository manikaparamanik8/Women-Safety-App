
// --- Page Navigation ---
const pages = document.querySelectorAll(".page");
const nextBtn = document.querySelector(".nextBtn");
const backBtn = document.querySelector(".backBtn");
let currentPage = 0;

function showPage(index) {
  pages.forEach((page, i) => {
    page.classList.toggle("active", i === index);
  });
  updateButtons();
}

function updateButtons() {
  backBtn.style.display = currentPage === 0 ? "none" : "block";
  nextBtn.style.display = pages[currentPage].id === "logoutPage" ? "none" : "block";
}

// --- Next & Back Buttons ---
nextBtn.addEventListener("click", () => {
  if (pages[currentPage].id === "logoutPage") return; // Stop on logout page
  currentPage = (currentPage + 1) % pages.length;
  showPage(currentPage);
});

backBtn.addEventListener("click", () => {
  if (currentPage > 0) currentPage--;
  showPage(currentPage);
});

updateButtons();


// --- LOGOUT PAGE ---

// --- LOGOUT PAGE ---
document.getElementById("logoutBtn").addEventListener("click", async () => {

  try {
    const { auth, signOut } = window.firebaseAuth;

    await signOut(auth);

    alert("You have logged out safely.");

    document.getElementById("dashboardPage").style.display = "none";

    document.querySelectorAll(".subPage").forEach(sp => {
      sp.classList.remove("active");
    });

    currentPage = Array.from(pages).findIndex(
      p => p.id === "logoutPage"
    );

    pages.forEach(p => p.classList.remove("active"));
    pages[currentPage].classList.add("active");

    updateButtons();

  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed. Please try again.");
  }

});

// --- Go Home from Logout Page ---
document.getElementById("homeBtn").addEventListener("click", () => {
  // Hide logout page
  document.getElementById("logoutPage").classList.remove("active");

  // Reset all pages and go to first (login/home)
  pages.forEach(p => p.classList.remove("active"));
  currentPage = 0;
  pages[currentPage].classList.add("active");

  // Show the main dashboard container again
  document.querySelector(".container").style.display = "block";

  // Update navigation buttons
  updateButtons();
});

// --- DASHBOARD FUNCTIONALITY ---
const subPages = document.querySelectorAll(".subPage");
const dashboardPage = document.getElementById("dashboardPage");

function showSubPage(id) {
  dashboardPage.style.display = "none";
  subPages.forEach(sp => sp.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

function backToDashboard() {
  subPages.forEach(sp => sp.classList.remove("active"));
  dashboardPage.style.display = "flex";
}

document.querySelectorAll(".backDashboard").forEach(btn => {
  btn.addEventListener("click", backToDashboard);
});

// --- Dashboard Buttons ---

document.getElementById("safeZoneBtn").addEventListener("click", () => {
  showSubPage("safeZonesPage");
  findNearbySafePlaces();
});

document.getElementById("safeTipsBtn").addEventListener("click", () => showSubPage("safeTipsPage"));
document.getElementById("sendMsgBtn").addEventListener("click", () => {
  showSubPage("sendMessagePage");
  loadSMSContacts();
});
document.getElementById("callPoliceBtn").addEventListener("click", () => showSubPage("callPolicePage"));


// --- REAL SHARE LOCATION FUNCTION ---
document.getElementById("shareLocationBtn").addEventListener("click", () => {

  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (position) => {

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;

      const shareData = {
        title: "My Current Location",
        text: "Here is my current location. Please check:",
        url: mapLink
      };

      try {
        if (navigator.share && navigator.canShare(shareData)) {
          await navigator.share(shareData);
        } else {
          await navigator.clipboard.writeText(mapLink);
          alert("Location link copied! You can now share it through WhatsApp or SMS.");
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          alert("Unable to share location. Please try again.");
        }
      }

    },

    (error) => {
      alert("Unable to access location. Please allow location permission.");
    },

    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );

});



// --- ADD EMERGENCY CONTACT ---


document.getElementById("addContactBtn").addEventListener("click", async () => {

  const user = window.firebaseAuth.auth.currentUser;

  if (!user) {
    alert("Please login first.");
    return;
  }

  const name = prompt("Enter contact name:");

  if (!name || !name.trim()) {
    alert("Please enter a contact name.");
    return;
  }

  let number = prompt("Enter contact number:");

  if (!number) {
    alert("Please enter a contact number.");
    return;
  }

  number = number.replace(/[\s-]/g, "");

  if (/^[6-9]\d{9}$/.test(number)) {
    number = "+91" + number;
  } else if (!/^\+91[6-9]\d{9}$/.test(number)) {
    alert("Please enter a valid Indian mobile number.");
    return;
  }

  const { db, collection, addDoc, getDocs } = window.firebaseDB;

  const contactsRef = collection(db, "users", user.uid, "contacts");

  try {
    const savedContacts = await getDocs(contactsRef);

    const duplicate = savedContacts.docs.some(
      doc => doc.data().number === number
    );

    if (duplicate) {
      alert("This contact is already saved.");
      return;
    }

    await addDoc(contactsRef, {
      name: name.trim(),
      number: number
    });

    alert("Contact saved successfully!");

  } catch (error) {
    console.error("Contact save error:", error);
    alert("Could not save contact. Please try again.");
  }

});


// --- REAL SOS EMERGENCY FUNCTION ---

document.getElementById("sosBtn").addEventListener("click", () => {

  const messageBox = document.getElementById("smsMessage");

  showSubPage("sendMessagePage");

  loadSMSContacts();

  messageBox.value =
    "EMERGENCY! I need help. Please contact me immediately.";

  if (!navigator.geolocation) {
    alert("Location is not supported by this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {

      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      const mapLink =
        `https://www.google.com/maps?q=${latitude},${longitude}`;

      messageBox.value =
        "EMERGENCY! I need help immediately. My current location: " +
        mapLink;

      alert("Your emergency message and location are ready.");

    },

    () => {
      alert("Location unavailable. You can still send the emergency message.");
    },

    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );

});

// --- LOGIN VALIDATION ---
// --- FIREBASE LOGIN ---
document.getElementById("loginBtn").addEventListener("click", async () => {

    const email = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (email === "" || password === "") {
        alert("Please enter email and password!");
        return;
    }

    try {
        const { auth, signInWithEmailAndPassword } = window.firebaseAuth;

        await signInWithEmailAndPassword(auth, email, password);

        alert("Login successful!");

        document.getElementById("loginPage").classList.remove("active");
        document.getElementById("dashboardPage").classList.add("active");

    } catch (error) {
        alert("Invalid Email or Password!");
        console.log(error);
    }
});


// --- REGISTER VALIDATION ---
// --- FIREBASE REGISTER ---
document.getElementById("registerBtn").addEventListener("click", async () => {

    const name = document.querySelector('#registerPage input[placeholder="Full Name"]').value.trim();
    const email = document.querySelector('#registerPage input[placeholder="Email"]').value.trim();
    const password = document.querySelector('#registerPage input[placeholder="Create Password"]').value.trim();

    if (name === "" || email === "" || password === "") {
        alert("Please fill all fields before registering!");
        return;
    }

    try {
        const {
            auth,
            createUserWithEmailAndPassword,
            updateProfile
        } = window.firebaseAuth;

        const userCredential = await createUserWithEmailAndPassword(auth, email, password);

        await updateProfile(userCredential.user, {
            displayName: name
        });

        alert("Registration successful! You can now log in.");

        document.getElementById("registerPage").classList.remove("active");
        document.getElementById("loginPage").classList.add("active");

    } catch (error) {
        alert(error.message);
        console.log(error);
    }
});
// --- WOMEN POLICE STATION DIRECTORY ---

const womenPoliceStations = [
  { district: "Howrah", name: "Howrah Women Police Station", phone: "03326372637" },
  { district: "Howrah", name: "Uluberia Women Police Station", phone: "03326610100" },
  { district: "North 24 Parganas", name: "Barasat Women Police Station", phone: "03325846628" },
  { district: "Bidhannagar", name: "Bidhannagar Women Police Station", phone: "03323670006" },
  { district: "Alipurduar", name: "Alipurduar Women Police Station", phone: "9147889215" },
  { district: "Bankura", name: "Bankura Women Police Station", phone: "03242255077" },
  { district: "Darjeeling", name: "Darjeeling Women Police Station", phone: "03542255440" },
  { district: "Jalpaiguri", name: "Jalpaiguri Women Police Station", phone: "03561224516" },
  { district: "Purulia", name: "Purulia Women Police Station", phone: "03252223562" }
];

// Display Police Stations
function displayPoliceStations(stations) {
  const policeList = document.getElementById("policeList");

  if (!policeList) return;

  if (stations.length === 0) {
    policeList.innerHTML = "<p>No police station found.</p>";
    return;
  }

  policeList.innerHTML = stations.map(station => `
    <div class="police-card">
      <h3>${station.name}</h3>
      <p>District: ${station.district}</p>
      <p>Phone: ${station.phone}</p>
      <a href="tel:${station.phone}">📞 Call Now</a>
    </div>
  `).join("");
}

// Search Police Stations
const policeSearch = document.getElementById("policeSearch");

if (policeSearch) {
  policeSearch.addEventListener("input", function () {
    const searchText = this.value.toLowerCase().trim();

    const filteredStations = womenPoliceStations.filter(station =>
      station.district.toLowerCase().includes(searchText) ||
      station.name.toLowerCase().includes(searchText)
    );

    displayPoliceStations(filteredStations);
  });
}

// Open Directory
document.getElementById("callPoliceBtn").addEventListener("click", () => {
  displayPoliceStations(womenPoliceStations);
});

// --- FIND NEARBY SAFE PLACES ---

function findNearbySafePlaces() {
  const status = document.getElementById("safeZoneStatus");
  const results = document.getElementById("safeZoneResults");

  status.textContent = "Getting your current location...";
  results.innerHTML = "";

  if (!navigator.geolocation) {
    status.textContent = "Geolocation is not supported by your browser.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      const places = [
        {
          name: "🚓 Nearby Police Stations",
          query: "police stations"
        },
        {
          name: "🏥 Nearby Hospitals",
          query: "hospitals"
        },
        {
          name: "👩 Nearby Women Help Centres",
          query: "women help centres"
        }
      ];

      status.textContent = "Choose a place to search near your location.";

      results.innerHTML = places.map(place => {
        const mapURL =
          "https://www.google.com/maps/search/?api=1&query=" +
          encodeURIComponent(place.query + " near " + lat + "," + lon);

        return `
          <div class="safe-place-card">
            <h3>${place.name}</h3>
            <a href="${mapURL}" target="_blank" rel="noopener noreferrer">
              📍 Find Nearby
            </a>
          </div>
        `;
      }).join("");
    },

    () => {
      status.textContent =
        "Unable to access location. Please allow location permission and try again.";
    },

    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );
}


 // --- REAL EMERGENCY SMS FUNCTION ---

async function loadSMSContacts() {
  const select = document.getElementById("smsContact");

  const user = window.firebaseAuth.auth.currentUser;

  select.innerHTML = '<option value="">Select Contact</option>';

  if (!user) return;

  const { db, collection, getDocs } = window.firebaseDB;

  try {
    const contactsRef = collection(db, "users", user.uid, "contacts");
    const snapshot = await getDocs(contactsRef);

    snapshot.forEach(doc => {
      const contact = doc.data();
      const option = document.createElement("option");

      option.value = contact.number;
      option.textContent = contact.name + " - " + contact.number;

      select.appendChild(option);
    });

  } catch (error) {
    console.error("SMS contacts loading error:", error);
    alert("Could not load emergency contacts.");
  }
}


// Select saved contact
document.getElementById("smsContact").addEventListener("change", function () {
  document.getElementById("smsNumber").value = this.value;
});

// Send SMS
document.getElementById("sendSmsNow").addEventListener("click", function () {

  const number = document.getElementById("smsNumber").value.trim();
  const message = document.getElementById("smsMessage").value.trim();

  if (!number) {
    alert("Please select or enter a contact number.");
    return;
  }

  if (!/^\+?[0-9]{10,15}$/.test(number)) {
    alert("Please enter a valid mobile number.");
    return;
  }

  if (!message) {
    alert("Please enter an emergency message.");
    return;
  }

  const smsLink =
    "sms:" + number + "?body=" + encodeURIComponent(message);

  window.location.href = smsLink;
});



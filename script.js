"use strict";
/*
 * Form Validation Demo — registration form with live validation.
 * Pure validation logic is kept separate from the DOM code so it can be
 * unit-tested in Node (see test_validation.js). Nothing is sent or stored:
 * the password is never saved, shown in the summary, or put in localStorage.
 */

var CITIES = ["Gujrat", "Lahore", "Karachi", "Islamabad", "Rawalpindi",
  "Faisalabad", "Multan", "Peshawar", "Other"];

var RESERVED_USERNAMES = ["admin", "administrator", "root", "support",
  "system", "user", "test", "null", "undefined"];

var COMMON_PASSWORDS = ["password", "password1", "password123", "12345678",
  "123456789", "qwerty123", "abc12345", "letmein123", "pakistan", "pakistan123",
  "iloveyou", "football", "welcome123", "admin123", "changeme"];

var SAMPLE = {
  name: "Ahmed Raza",
  username: "ahmed.raza",
  email: "ahmed.raza@example.com",
  phone: "0300-1234567",
  dob: "2004-05-15",
  city: "Gujrat",
  password: "Str0ng!Pass2026",
  confirm: "Str0ng!Pass2026",
  terms: true
};

function result(valid, message) { return { valid: valid, message: message }; }
function clean(value) { return String(value == null ? "" : value).trim(); }

/* ---------------- Field validators ---------------- */

function validateName(value) {
  var name = clean(value).replace(/\s+/g, " ");
  if (!name) return result(false, "Please enter your full name.");
  if (name.length < 3) return result(false, "Name is too short — at least 3 characters.");
  if (name.length > 60) return result(false, "Name is too long — at most 60 characters.");
  if (!/^[\p{L}][\p{L} .'-]*$/u.test(name)) {
    return result(false, "Name can only contain letters, spaces, dots, hyphens and apostrophes.");
  }
  if (name.split(" ").length < 2) {
    return result(false, "Please enter your full name — first and last name.");
  }
  return result(true, "Looks good.");
}

function validateUsername(value) {
  var username = clean(value).toLowerCase();
  if (!username) return result(false, "Please choose a username.");
  if (username.length < 4) return result(false, "Username is too short — at least 4 characters.");
  if (username.length > 20) return result(false, "Username is too long — at most 20 characters.");
  if (!/^[a-z]/.test(username)) return result(false, "Username must start with a letter.");
  if (!/^[a-z][a-z0-9._]*$/.test(username)) {
    return result(false, "Only letters, numbers, dots and underscores are allowed — no spaces.");
  }
  if (/[._]{2}/.test(username)) return result(false, "Dots and underscores cannot be doubled (.. or __).");
  if (/[._]$/.test(username)) return result(false, "Username cannot end with a dot or underscore.");
  if (RESERVED_USERNAMES.indexOf(username) !== -1) {
    return result(false, "That username is reserved — please choose another.");
  }
  return result(true, "@" + username + " is available (demo).");
}

function validateEmail(value) {
  var email = clean(value).toLowerCase();
  if (!email) return result(false, "Please enter your email address.");
  if (email.length > 254) return result(false, "Email is too long.");
  if (/\s/.test(email)) return result(false, "Email cannot contain spaces.");
  var parts = email.split("@");
  if (parts.length !== 2) return result(false, "Email must contain exactly one @ sign.");
  var local = parts[0], domain = parts[1];
  if (!local || local.length > 64) return result(false, "The part before @ is missing or too long.");
  if (/^\.|\.$|\.\./.test(local)) return result(false, "Dots cannot start, end or double up before the @.");
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/.test(local)) {
    return result(false, "The part before @ contains characters that are not allowed.");
  }
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) {
    return result(false, "Enter a complete domain, e.g. example.com.");
  }
  var labels = domain.split(".");
  for (var i = 0; i < labels.length; i++) {
    if (/^-|-$/.test(labels[i])) return result(false, "Domain parts cannot start or end with a hyphen.");
  }
  if (!/^[a-z]{2,}$/.test(labels[labels.length - 1])) {
    return result(false, "The ending (like .com or .pk) must be at least 2 letters.");
  }
  return result(true, "Looks good.");
}

/* Pakistani mobile: accepts 0300-1234567, 03001234567, +92 300 1234567,
   923001234567 — always normalised to 03XX-XXXXXXX. Landlines rejected. */
function normalisePhone(value) {
  var digits = clean(value).replace(/[\s()-]/g, "");
  if (digits.indexOf("+92") === 0) digits = "0" + digits.slice(3);
  else if (/^92\d{10}$/.test(digits)) digits = "0" + digits.slice(2);
  if (!/^03\d{9}$/.test(digits)) return null;
  return digits.slice(0, 4) + "-" + digits.slice(4);
}

function validatePhone(value) {
  var raw = clean(value);
  if (!raw) return result(false, "Please enter your mobile number.");
  if (/[^\d\s()+-]/.test(raw)) return result(false, "Phone number can only contain digits, spaces, hyphens and a leading +92.");
  var normalised = normalisePhone(raw);
  if (!normalised) {
    return result(false, "Enter a Pakistani mobile number like 0300-1234567 (03 followed by 9 digits).");
  }
  return result(true, "Will be saved as " + normalised + ".");
}

function parseDob(value) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(clean(value));
  if (!m) return null;
  var year = +m[1], month = +m[2], day = +m[3];
  var date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null; // e.g. 31 February does not exist
  }
  return date;
}

function ageOn(dob, today) {
  var age = today.getFullYear() - dob.getFullYear();
  var monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
  return age;
}

function validateDob(value, today) {
  today = today || new Date();
  if (!clean(value)) return result(false, "Please enter your date of birth.");
  var dob = parseDob(value);
  if (!dob) return result(false, "That date does not exist — please check day, month and year.");
  if (dob > today) return result(false, "Date of birth cannot be in the future.");
  var age = ageOn(dob, today);
  if (age < 13) return result(false, "You must be at least 13 years old to register.");
  if (age > 100) return result(false, "Please check the year — age works out to over 100.");
  return result(true, "Age: " + age + " years.");
}

function validateCity(value) {
  if (!clean(value)) return result(false, "Please select your city.");
  if (CITIES.indexOf(value) === -1) return result(false, "Please select a city from the list.");
  return result(true, "Looks good.");
}

/* Strength: one point each for length 8+, length 12+, lowercase, uppercase,
   digit and symbol (max 6). Labels match the checklist under the field. */
function passwordStrength(password) {
  var pw = String(password == null ? "" : password);
  var checks = {
    length: pw.length >= 8,
    long: pw.length >= 12,
    lower: /[a-z]/.test(pw),
    upper: /[A-Z]/.test(pw),
    digit: /\d/.test(pw),
    symbol: /[^A-Za-z0-9\s]/.test(pw)
  };
  var score = 0;
  Object.keys(checks).forEach(function (k) { if (checks[k]) score++; });
  var label, cssClass, percent;
  if (pw.length === 0) { label = "—"; cssClass = ""; percent = 0; }
  else if (score <= 2) { label = "Weak"; cssClass = "weak"; percent = 20; }
  else if (score === 3) { label = "Fair"; cssClass = "fair"; percent = 40; }
  else if (score === 4) { label = "Good"; cssClass = "good"; percent = 60; }
  else if (score === 5) { label = "Strong"; cssClass = "strong"; percent = 80; }
  else { label = "Very strong"; cssClass = "very-strong"; percent = 100; }
  return { score: score, label: label, cssClass: cssClass, percent: percent, checks: checks };
}

function validatePassword(value, context) {
  var pw = String(value == null ? "" : value);
  context = context || {};
  if (!pw) return result(false, "Please create a password.");
  if (pw.length < 8) return result(false, "Password is too short — at least 8 characters (" + pw.length + " so far).");
  if (pw.length > 64) return result(false, "Password is too long — at most 64 characters.");
  if (/\s/.test(pw)) return result(false, "Password cannot contain spaces.");
  var strength = passwordStrength(pw);
  var classes = ["lower", "upper", "digit", "symbol"].filter(function (k) { return strength.checks[k]; }).length;
  if (classes < 3) {
    return result(false, "Use at least 3 of: lowercase, uppercase, numbers and symbols.");
  }
  if (COMMON_PASSWORDS.indexOf(pw.toLowerCase()) !== -1) {
    return result(false, "That is a very common password — please choose a stronger one.");
  }
  var lowerPw = pw.toLowerCase();
  var personal = [];
  if (context.username) personal.push(clean(context.username).toLowerCase());
  if (context.email) personal.push(clean(context.email).toLowerCase().split("@")[0]);
  if (context.name) {
    clean(context.name).toLowerCase().split(/\s+/).forEach(function (part) {
      if (part.length >= 3) personal.push(part);
    });
  }
  for (var i = 0; i < personal.length; i++) {
    if (personal[i].length >= 3 && lowerPw.indexOf(personal[i]) !== -1) {
      return result(false, "Password must not contain your name, username or email.");
    }
  }
  return result(true, "Strength: " + strength.label + ".");
}

function validateConfirm(password, confirm) {
  var pw = String(password == null ? "" : password);
  var cf = String(confirm == null ? "" : confirm);
  if (!cf) return result(false, "Please type your password again.");
  if (cf !== pw) return result(false, "Passwords do not match yet.");
  return result(true, "Passwords match.");
}

function validateTerms(checked) {
  return checked
    ? result(true, "Thank you.")
    : result(false, "Please agree to the terms and conditions to continue.");
}

/* ---------------- Whole form ---------------- */

var FIELD_ORDER = ["name", "username", "email", "phone", "dob", "city",
  "password", "confirm", "terms"];

var FIELD_LABELS = {
  name: "Full name", username: "Username", email: "Email address",
  phone: "Mobile number", dob: "Date of birth", city: "City",
  password: "Password", confirm: "Confirm password", terms: "Terms agreement"
};

function validateForm(values, today) {
  values = values || {};
  var fields = {
    name: validateName(values.name),
    username: validateUsername(values.username),
    email: validateEmail(values.email),
    phone: validatePhone(values.phone),
    dob: validateDob(values.dob, today),
    city: validateCity(values.city),
    password: validatePassword(values.password, values),
    confirm: validateConfirm(values.password, values.confirm),
    terms: validateTerms(values.terms === true)
  };
  var validCount = FIELD_ORDER.filter(function (f) { return fields[f].valid; }).length;
  var dob = parseDob(values.dob || "");
  return {
    fields: fields,
    validCount: validCount,
    total: FIELD_ORDER.length,
    percent: Math.round((validCount / FIELD_ORDER.length) * 100),
    allValid: validCount === FIELD_ORDER.length,
    normalised: {
      name: clean(values.name).replace(/\s+/g, " "),
      username: clean(values.username).toLowerCase(),
      email: clean(values.email).toLowerCase(),
      phone: normalisePhone(values.phone || ""),
      dob: clean(values.dob),
      age: dob ? ageOn(dob, today || new Date()) : null,
      city: values.city || ""
    }
  };
}

function formatDob(iso) {
  var dob = parseDob(iso || "");
  if (!dob) return iso || "";
  return dob.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/* ---------------- Browser UI ---------------- */

if (typeof document !== "undefined") {
  (function () {
    var inputs = {
      name: document.getElementById("nameInput"),
      username: document.getElementById("usernameInput"),
      email: document.getElementById("emailInput"),
      phone: document.getElementById("phoneInput"),
      dob: document.getElementById("dobInput"),
      city: document.getElementById("citySelect"),
      password: document.getElementById("passwordInput"),
      confirm: document.getElementById("confirmInput"),
      terms: document.getElementById("termsCheck")
    };
    var feedback = {};
    FIELD_ORDER.forEach(function (f) {
      feedback[f] = document.getElementById(f + "Feedback");
    });
    var form = document.getElementById("registerForm");
    var status = document.getElementById("formStatus");
    var strengthBar = document.getElementById("strengthBar");
    var strengthLabel = document.getElementById("strengthLabel");
    var progressBar = document.getElementById("progressBar");
    var progressText = document.getElementById("progressText");
    var progressPercent = document.getElementById("progressPercent");
    var checklist = document.getElementById("checklist");
    var successCard = document.getElementById("successCard");
    var summaryList = document.getElementById("summaryList");

    var touched = {};
    var submitted = false;

    var checklistItems = {};
    FIELD_ORDER.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = FIELD_LABELS[f];
      checklist.appendChild(li);
      checklistItems[f] = li;
    });

    function readValues() {
      return {
        name: inputs.name.value,
        username: inputs.username.value,
        email: inputs.email.value,
        phone: inputs.phone.value,
        dob: inputs.dob.value,
        city: inputs.city.value,
        password: inputs.password.value,
        confirm: inputs.confirm.value,
        terms: inputs.terms.checked
      };
    }

    function render() {
      var values = readValues();
      var state = validateForm(values);

      FIELD_ORDER.forEach(function (f) {
        var field = state.fields[f];
        var show = touched[f] || submitted;
        var el = inputs[f];
        if (f !== "terms") {
          el.classList.toggle("is-valid", show && field.valid);
          el.classList.toggle("is-invalid", show && !field.valid);
          el.setAttribute("aria-invalid", show && !field.valid ? "true" : "false");
        }
        feedback[f].textContent = show ? (field.valid ? "✓ " : "✗ ") + field.message : "";
        feedback[f].className = "feedback " + (show ? (field.valid ? "valid" : "invalid") : "");
        checklistItems[f].classList.toggle("met", field.valid);
      });

      var strength = passwordStrength(values.password);
      strengthBar.style.width = strength.percent + "%";
      strengthBar.className = "strength-bar " + strength.cssClass;
      strengthLabel.textContent = strength.label;
      document.getElementById("checkLength").classList.toggle("met", strength.checks.length);
      document.getElementById("checkLower").classList.toggle("met", strength.checks.lower);
      document.getElementById("checkUpper").classList.toggle("met", strength.checks.upper);
      document.getElementById("checkDigit").classList.toggle("met", strength.checks.digit);
      document.getElementById("checkSymbol").classList.toggle("met", strength.checks.symbol);

      progressBar.style.width = state.percent + "%";
      progressText.textContent = state.validCount + " of " + state.total;
      progressPercent.textContent = state.percent + "%";
      return state;
    }

    function setStatus(message, isError) {
      status.textContent = message;
      status.className = "status" + (isError ? " error-status" : "");
    }

    function hideSuccess() {
      successCard.classList.add("d-none");
      FIELD_ORDER.forEach(function (f) { inputs[f].disabled = false; });
      document.getElementById("submitBtn").disabled = false;
    }

    FIELD_ORDER.forEach(function (f) {
      var el = inputs[f];
      var eventName = (f === "city" || f === "terms" || f === "dob") ? "change" : "input";
      el.addEventListener(eventName, function () {
        if (el.value || f === "terms") touched[f] = true;
        render();
      });
      el.addEventListener("blur", function () {
        touched[f] = true;
        render();
      });
    });
    // Changing the password re-checks the confirm field too (and vice versa
    // the personal-info rule re-checks the password) — render() covers both.

    function wireToggle(buttonId, input, label) {
      var btn = document.getElementById(buttonId);
      btn.addEventListener("click", function () {
        var showing = input.type === "text";
        input.type = showing ? "password" : "text";
        btn.textContent = showing ? "Show" : "Hide";
        btn.setAttribute("aria-label", (showing ? "Show " : "Hide ") + label);
        input.focus();
      });
    }
    wireToggle("togglePassword", inputs.password, "password");
    wireToggle("toggleConfirm", inputs.confirm, "confirm password");

    document.getElementById("sampleBtn").addEventListener("click", function () {
      hideSuccess();
      inputs.name.value = SAMPLE.name;
      inputs.username.value = SAMPLE.username;
      inputs.email.value = SAMPLE.email;
      inputs.phone.value = SAMPLE.phone;
      inputs.dob.value = SAMPLE.dob;
      inputs.city.value = SAMPLE.city;
      inputs.password.value = SAMPLE.password;
      inputs.confirm.value = SAMPLE.confirm;
      inputs.terms.checked = SAMPLE.terms;
      FIELD_ORDER.forEach(function (f) { touched[f] = true; });
      submitted = false;
      render();
      setStatus("Sample data filled — press Create account to see the success summary.", false);
    });

    function clearForm() {
      hideSuccess();
      FIELD_ORDER.forEach(function (f) {
        if (f === "terms") inputs[f].checked = false;
        else inputs[f].value = "";
        touched[f] = false;
      });
      submitted = false;
      render();
    }
    document.getElementById("clearBtn").addEventListener("click", function () {
      clearForm();
      setStatus("Form cleared.", false);
      inputs.name.focus();
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      submitted = true;
      FIELD_ORDER.forEach(function (f) { touched[f] = true; });
      var state = render();

      if (!state.allValid) {
        var firstBad = FIELD_ORDER.filter(function (f) { return !state.fields[f].valid; })[0];
        var remaining = state.total - state.validCount;
        setStatus("Almost there — " + remaining + (remaining === 1 ? " field needs" : " fields need") +
          " attention. First: " + FIELD_LABELS[firstBad] + ".", true);
        var el = inputs[firstBad];
        el.classList.remove("shake");
        void el.offsetWidth; // restart the shake animation
        el.classList.add("shake");
        el.focus();
        return;
      }

      var n = state.normalised;
      var rows = [
        ["Full name", n.name],
        ["Username", "@" + n.username],
        ["Email", n.email],
        ["Mobile", n.phone],
        ["Date of birth", formatDob(n.dob) + " (age " + n.age + ")"],
        ["City", n.city],
        ["Password", "•••••••• (hidden, never stored)"]
      ];
      summaryList.innerHTML = "";
      rows.forEach(function (row) {
        var wrap = document.createElement("div");
        wrap.className = "summary-row";
        var dt = document.createElement("dt"); dt.textContent = row[0];
        var dd = document.createElement("dd"); dd.textContent = row[1];
        wrap.appendChild(dt); wrap.appendChild(dd);
        summaryList.appendChild(wrap);
      });
      successCard.classList.remove("d-none");
      FIELD_ORDER.forEach(function (f) { inputs[f].disabled = true; });
      document.getElementById("submitBtn").disabled = true;
      setStatus("Account created successfully (demo) — see the summary.", false);
      successCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });

    document.getElementById("editBtn").addEventListener("click", function () {
      hideSuccess();
      setStatus("You can edit your details and create the account again.", false);
      inputs.name.focus();
    });
    document.getElementById("againBtn").addEventListener("click", function () {
      clearForm();
      setStatus("Ready for the next registration.", false);
      inputs.name.focus();
    });

    render();
  })();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    CITIES, SAMPLE, FIELD_ORDER, FIELD_LABELS,
    validateName, validateUsername, validateEmail, normalisePhone,
    validatePhone, parseDob, ageOn, validateDob, validateCity,
    passwordStrength, validatePassword, validateConfirm, validateTerms,
    validateForm, formatDob
  };
}

"use strict";
/* Logic tests for the Form Validation Demo. Run: node test_validation.js */
const {
  SAMPLE, validateName, validateUsername, validateEmail, normalisePhone,
  validatePhone, parseDob, ageOn, validateDob, validateCity,
  passwordStrength, validatePassword, validateConfirm, validateTerms,
  validateForm, formatDob
} = require("./script.js");

let passed = 0, failed = 0;
function check(name, actual, expected) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a === e) { passed++; }
  else { failed++; console.log("FAIL: " + name + " — expected " + e + ", got " + a); }
}
function valid(name, res) { check(name + " is valid", res.valid, true); }
function invalid(name, res) { check(name + " is invalid", res.valid, false); }

const TODAY = new Date(2026, 11, 26); // 26 Dec 2026, fixed for age tests

/* --- Name --- */
valid("full name", validateName("Ahmed Raza"));
valid("name with extra spaces", validateName("  Muhammad   Zubair "));
valid("name with hyphen/apostrophe", validateName("Maryam Al-Siddiqui"));
invalid("empty name", validateName(""));
invalid("one-word name", validateName("Ahmed"));
invalid("name with digits", validateName("Ahmed123 Raza"));
invalid("too-short name", validateName("Al"));
invalid("name starting with dot", validateName(".Ahmed Raza"));

/* --- Username --- */
valid("dotted username", validateUsername("ahmed.raza"));
valid("username with underscore+digits", validateUsername("zubair_dev99"));
valid("uppercase username (lowercased)", validateUsername("Ahmed.Raza"));
invalid("empty username", validateUsername(""));
invalid("3-char username", validateUsername("abc"));
invalid("21-char username", validateUsername("a".repeat(21)));
invalid("username starting with digit", validateUsername("9ahmed"));
invalid("username with space", validateUsername("ahmed raza"));
invalid("username with double dot", validateUsername("ahmed..raza"));
invalid("username ending with dot", validateUsername("ahmed."));
invalid("reserved username", validateUsername("admin"));

/* --- Email --- */
valid("normal email", validateEmail("ahmed.raza@example.com"));
valid("email with +tag and .pk", validateEmail("ahmed+dev@mail.example.pk"));
invalid("empty email", validateEmail(""));
invalid("email without @", validateEmail("ahmed.example.com"));
invalid("email with two @", validateEmail("a@b@example.com"));
invalid("email without domain dot", validateEmail("ahmed@localhost"));
invalid("email with space", validateEmail("ahmed raza@example.com"));
invalid("email local double dot", validateEmail("ahmed..raza@example.com"));
invalid("email local leading dot", validateEmail(".ahmed@example.com"));
invalid("email 1-letter TLD", validateEmail("ahmed@example.c"));
invalid("email domain hyphen edge", validateEmail("ahmed@-example.com"));

/* --- Pakistani phone --- */
check("normalise dashed", normalisePhone("0300-1234567"), "0300-1234567");
check("normalise plain", normalisePhone("03001234567"), "0300-1234567");
check("normalise +92 spaced", normalisePhone("+92 300 1234567"), "0300-1234567");
check("normalise 92 prefix", normalisePhone("923001234567"), "0300-1234567");
check("normalise with brackets", normalisePhone("(0300) 1234567"), "0300-1234567");
check("landline rejected", normalisePhone("053-1234567"), null);
check("short number rejected", normalisePhone("0300-123456"), null);
check("long number rejected", normalisePhone("0300-12345678"), null);
check("non-03 mobile rejected", normalisePhone("0400-1234567"), null);
valid("valid phone", validatePhone("+92 321 7654321"));
invalid("empty phone", validatePhone(""));
invalid("phone with letters", validatePhone("0300-ABCDEFG"));

/* --- Date of birth / age --- */
check("age after birthday", ageOn(new Date(2004, 4, 15), TODAY), 22);
check("age before birthday", ageOn(new Date(2004, 11, 31), TODAY), 21);
check("age on birthday", ageOn(new Date(2004, 11, 26), TODAY), 22);
check("31 Feb does not parse", parseDob("2004-02-31"), null);
check("garbage dob does not parse", parseDob("15/05/2004"), null);
valid("adult dob", validateDob("2004-05-15", TODAY));
valid("exactly 13", validateDob("2013-12-26", TODAY));
invalid("under 13", validateDob("2013-12-27", TODAY));
invalid("future dob", validateDob("2027-01-01", TODAY));
invalid("empty dob", validateDob("", TODAY));
invalid("over 100", validateDob("1920-01-01", TODAY));
check("formatDob", formatDob("2004-05-15"), "15 May 2004");

/* --- City --- */
valid("listed city", validateCity("Gujrat"));
valid("Other city", validateCity("Other"));
invalid("no city", validateCity(""));
invalid("unlisted city", validateCity("London"));

/* --- Password strength --- */
check("empty strength", passwordStrength("").label, "—");
check("weak strength", passwordStrength("abc").label, "Weak");
check("8 lowercase only is weak (score 2)", passwordStrength("abcdefgh").label, "Weak");
check("fair strength (score 3)", passwordStrength("Abcdefgh").label, "Fair");
check("good strength (score 4)", passwordStrength("Abcdefg1").label, "Good");
check("strong strength (score 5)", passwordStrength("Abcdef1!").label, "Strong");
check("very strong strength", passwordStrength("Str0ng!Pass2026").label, "Very strong");
check("very strong score", passwordStrength("Str0ng!Pass2026").score, 6);
check("strength percent very strong", passwordStrength("Str0ng!Pass2026").percent, 100);

/* --- Password rules --- */
const ctx = { name: "Ahmed Raza", username: "ahmed.raza", email: "ahmed.raza@example.com" };
valid("strong password", validatePassword("Str0ng!Pass2026", ctx));
invalid("empty password", validatePassword("", ctx));
invalid("short password", validatePassword("Ab1!", ctx));
invalid("only lowercase+digits", validatePassword("abcd1234", ctx));
invalid("common password", validatePassword("password123", ctx));
invalid("password with space", validatePassword("Str0ng Pass!", ctx));
invalid("password containing first name", validatePassword("Ahmed@2026Strong", ctx));
invalid("password containing username", validatePassword("ahmed.raza@99", ctx));
invalid("password containing email name", validatePassword("Xahmed.raza99!", ctx));

/* --- Confirm + terms --- */
valid("matching confirm", validateConfirm("Str0ng!Pass2026", "Str0ng!Pass2026"));
invalid("mismatched confirm", validateConfirm("Str0ng!Pass2026", "Str0ng!Pass2027"));
invalid("empty confirm", validateConfirm("Str0ng!Pass2026", ""));
valid("terms agreed", validateTerms(true));
invalid("terms not agreed", validateTerms(false));

/* --- Whole form --- */
const sample = validateForm(SAMPLE, TODAY);
check("sample all valid", sample.allValid, true);
check("sample 9 of 9", sample.validCount, 9);
check("sample 100%", sample.percent, 100);
check("sample normalised phone", sample.normalised.phone, "0300-1234567");
check("sample age", sample.normalised.age, 22);

const empty = validateForm({}, TODAY);
check("empty form 0 of 9", empty.validCount, 0);
check("empty form not all valid", empty.allValid, false);

const partial = validateForm({ ...SAMPLE, email: "not-an-email", terms: false }, TODAY);
check("partial form 7 of 9", partial.validCount, 7);
check("partial percent", partial.percent, 78);
check("partial email flagged", partial.fields.email.valid, false);
check("partial terms flagged", partial.fields.terms.valid, false);
check("partial name still valid", partial.fields.name.valid, true);

/* Changing password after confirm must break the match */
const changed = validateForm({ ...SAMPLE, password: "Different!Pass99" }, TODAY);
check("changed password breaks confirm", changed.fields.confirm.valid, false);
check("changed password itself valid", changed.fields.password.valid, true);

console.log(passed + " passed, " + failed + " failed");
process.exit(failed === 0 ? 0 : 1);

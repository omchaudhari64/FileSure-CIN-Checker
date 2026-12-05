
const cinInput = document.getElementById("cinInput");
const inputCount = document.getElementById("inputCount");

const validateBtn = document.getElementById("validateBtn");
const clearBtn = document.getElementById("clearBtn");
const sampleBtn = document.getElementById("sampleBtn");

const inputFeedback = document.getElementById("inputFeedback");
const summaryCards = document.getElementById("summaryCards");

const validCount = document.getElementById("validCount");
const invalidCount = document.getElementById("invalidCount");
const duplicateCount = document.getElementById("duplicateCount");

const resultsSection = document.getElementById("resultsSection");
const resultsBody = document.getElementById("resultsBody");
const emptyState = document.getElementById("emptyState");
const tableWrapper = document.getElementById("tableWrapper");
const resultMessage = document.getElementById("resultMessage");

const currentYear = new Date().getFullYear();

const stateCodes = {
    AN: "Andaman and Nicobar Islands",
    AP: "Andhra Pradesh",
    AR: "Arunachal Pradesh",
    AS: "Assam",
    BR: "Bihar",
    CH: "Chandigarh",
    CT: "Chhattisgarh",
    DD: "Daman and Diu",
    DL: "Delhi",
    DN: "Dadra and Nagar Haveli",
    GA: "Goa",
    GJ: "Gujarat",
    HR: "Haryana",
    HP: "Himachal Pradesh",
    JK: "Jammu and Kashmir",
    JH: "Jharkhand",
    KA: "Karnataka",
    KL: "Kerala",
    LD: "Lakshadweep",
    MP: "Madhya Pradesh",
    MH: "Maharashtra",
    MN: "Manipur",
    ML: "Meghalaya",
    MZ: "Mizoram",
    NL: "Nagaland",
    OR: "Odisha (legacy code)",
    OD: "Odisha",
    PB: "Punjab",
    PY: "Puducherry",
    RJ: "Rajasthan",
    SK: "Sikkim",
    TN: "Tamil Nadu",
    TG: "Telangana",
    TR: "Tripura",
    UP: "Uttar Pradesh",
    UT: "Uttarakhand",
    WB: "West Bengal"
};

const companyTypes = {
    PLC: "Public Limited Company",
    PTC: "Private Limited Company",
    OPC: "One Person Company",
    NPL: "Section 8 / Not-for-profit Company",
    GOI: "Government of India Company",
    SGC: "State Government Company",
    FLC: "Financial Lease Company",
    FTC: "Foreign Company",
    ULL: "Unlimited Liability Company",
    ULT: "Unlimited Company",
    GAP: "General Association Public",
    GAT: "General Association Private"
};

// Update entry counter
function updateInputCount() {
    const entries = cinInput.value
        .split("\n")
        .filter(line => line.trim() !== "");

    inputCount.textContent = `${entries.length} entries`;
}

cinInput.addEventListener("input", updateInputCount);

// Validate CIN format
function validateCIN(number) {
    const cin = number.toUpperCase();

    if (cin.length !== 21) {
        return {
            valid: false,
            error: "CIN must contain exactly 21 characters."
        };
    }

    if (!/^[LU]/.test(cin)) {
        return {
            valid: false,
            error: "CIN must start with L or U."
        };
    }

    if (!/^[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}$/.test(cin)) {
        return {
            valid: false,
            error: "Invalid CIN structure. Check the characters and their positions."
        };
    }

    const stateCode = cin.substring(6, 8);

    if (!stateCodes[stateCode]) {
        return {
            valid: false,
            error: `Unknown state or ROC code: ${stateCode}.`
        };
    }

    const year = Number(cin.substring(8, 12));

    if (year < 1850 || year > currentYear) {
        return {
            valid: false,
            error: "Invalid incorporation year."
        };
    }

    const typeCode = cin.substring(12, 15);

    if (!companyTypes[typeCode]) {
        return {
            valid: false,
            error: `Unknown company type code: ${typeCode}.`
        };
    }

    return {
        valid: true,
        number: cin,
        category: "CIN",
        details: cin.startsWith("L")
            ? "Listed Company"
            : "Unlisted Company",
        state: stateCodes[stateCode],
        year: year,
        companyType: companyTypes[typeCode],
        error: "Valid format"
    };
}

// Validate LLPIN format
function validateLLPIN(number) {
    const llpin = number.toUpperCase().replace(/-/g, "");

    if (!/^[A-Z]{3}[0-9]{4}$/.test(llpin)) {
        return {
            valid: false,
            error: "LLPIN must contain 3 letters followed by 4 digits."
        };
    }

    return {
        valid: true,
        number: llpin,
        category: "LLPIN",
        details: "Limited Liability Partnership",
        state: "Not encoded",
        year: "Not encoded",
        companyType: "LLP",
        error: "Valid format"
    };
}

// Identify and validate each number
function validateNumber(number) {
    const value = number.trim().toUpperCase();

    if (value.startsWith("L") || value.startsWith("U")) {
        return validateCIN(value);
    }

    return validateLLPIN(value);
}

// Create safe table cell
function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "—";
    row.appendChild(cell);
}

// Display validation results
function displayResults(results) {
    resultsBody.innerHTML = "";

    let valid = 0;
    let invalid = 0;
    let duplicates = 0;

    const seen = new Set();

    results.forEach(result => {
        if (result.valid) {
            valid++;
        } else {
            invalid++;
        }

        const normalized = result.number
            .toUpperCase()
            .replace(/-/g, "");

        const isDuplicate = seen.has(normalized);

        if (isDuplicate) {
            duplicates++;
        } else {
            seen.add(normalized);
        }

        const row = document.createElement("tr");

        if (isDuplicate) {
            row.classList.add("duplicate-row");
        }

        addCell(row, result.number);

        addCell(row, result.category || "Unknown");

        const statusCell = document.createElement("td");
        const badge = document.createElement("span");

        badge.textContent = result.valid ? "Valid" : "Invalid";
        badge.className = result.valid
            ? "valid-badge"
            : "invalid-badge";

        statusCell.appendChild(badge);

        if (isDuplicate) {
            const duplicateLabel = document.createElement("div");
            duplicateLabel.textContent = "Duplicate";
            duplicateLabel.className = "duplicate-label";
            statusCell.appendChild(duplicateLabel);
        }

        row.appendChild(statusCell);

        addCell(row, result.details || "—");
        addCell(row, result.state || "—");
        addCell(row, result.year || "—");
        addCell(row, result.companyType || "—");

        const errorCell = document.createElement("td");
        errorCell.textContent = result.error;
        errorCell.className = "error-detail";
        row.appendChild(errorCell);

        resultsBody.appendChild(row);
    });

    validCount.textContent = valid;
    invalidCount.textContent = invalid;
    duplicateCount.textContent = duplicates;

    summaryCards.hidden = false;
    emptyState.hidden = true;
    tableWrapper.hidden = false;

    resultMessage.textContent =
        `${results.length} entries checked successfully.`;
}

// Validate button
validateBtn.addEventListener("click", function () {
    inputFeedback.hidden = true;
    inputFeedback.textContent = "";

    const numbers = cinInput.value
        .split("\n")
        .map(number => number.trim())
        .filter(number => number !== "");

    if (numbers.length === 0) {
        inputFeedback.textContent =
            "Please enter at least one CIN or LLPIN number.";
        inputFeedback.hidden = false;
        return;
    }

    if (numbers.length > 500) {
        inputFeedback.textContent =
            "Maximum 500 entries are allowed per batch.";
        inputFeedback.hidden = false;
        return;
    }

    const results = numbers.map(validateNumber);

    displayResults(results);

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

// Clear button
clearBtn.addEventListener("click", function () {
    cinInput.value = "";

    resultsBody.innerHTML = "";

    inputFeedback.hidden = true;
    summaryCards.hidden = true;

    emptyState.hidden = false;
    tableWrapper.hidden = true;

    resultMessage.textContent =
        "Your validation results will appear here.";

    updateInputCount();
});

// Sample button
sampleBtn.addEventListener("click", function () {
    cinInput.value = [
        "L17110MH1973PLC019786",
        "U72200KA2015PTC082236",
        "AAA1234",
        "INVALID123"
    ].join("\n");

    updateInputCount();

    inputFeedback.hidden = true;
});

updateInputCount();


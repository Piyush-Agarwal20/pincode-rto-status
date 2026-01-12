// High RTO states based on vehicle registration costs
const HIGH_RTO_STATES = [
    'MAHARASHTRA',
    'KARNATAKA',
    'DELHI',
    'TELANGANA',
    'TAMIL NADU',
    'GUJARAT',
    'HARYANA',
    'RAJASTHAN',
    'PUNJAB'
];

let pincodeDatabase = [];

// Load the pincode database from JSON file
async function loadPincodeData() {
    try {
        const response = await fetch('pincodes.json');
        pincodeDatabase = await response.json();
        console.log('Pincode database loaded:', pincodeDatabase.length, 'entries');
    } catch (error) {
        console.error('Error loading pincode database:', error);
    }
}

// Initialize on page load
loadPincodeData();

// Validate Indian pincode format
function isValidPincode(pincode) {
    const pincodeRegex = /^[1-9][0-9]{5}$/;
    return pincodeRegex.test(pincode);
}

// Find pincode in database
function findPincodeData(pincode) {
    console.log('Searching for pincode:', pincode);
    return pincodeDatabase.find(item => item.Pincode === pincode);
}

// Check RTO status
async function checkRTO() {
    const pincodeInput = document.getElementById('pincode');
    const pincode = pincodeInput.value.trim();
    const resultDiv = document.getElementById('result');
    const loader = document.getElementById('loader');
    const checkBtn = document.getElementById('checkBtn');

    // Reset previous results
    resultDiv.classList.remove('show', 'high-rto', 'moderate-rto', 'low-rto', 'error');
    resultDiv.innerHTML = '';

    // Validate input
    if (!pincode) {
        showError('Please enter a pincode');
        return;
    }

    if (!isValidPincode(pincode)) {
        showError('Invalid pincode format. Please enter a valid 6-digit Indian pincode.');
        return;
    }

    // Show loader
    loader.classList.add('show');
    checkBtn.disabled = true;

    // Simulate API call delay for better UX
    await new Promise(resolve => setTimeout(resolve, 500));

    // Find pincode in local database
    const pincodeData = findPincodeData(pincode);

    if (!pincodeData) {
        // Try to validate with external API
        try {
            const isValid = await validatePincodeWithAPI(pincode);
            loader.classList.remove('show');
            checkBtn.disabled = false;
            
            if (isValid) {
                showError('Pincode exists but not in our RTO database. Please try another pincode.');
            } else {
                showError('Invalid pincode. This pincode does not exist in India.');
            }
            return;
        } catch (error) {
            loader.classList.remove('show');
            checkBtn.disabled = false;
            showError('Pincode not found in our database. Please verify and try again.');
            return;
        }
    }

    // Hide loader
    loader.classList.remove('show');
    checkBtn.disabled = false;

    // Check if state is high RTO
    const stateName = pincodeData.state.toUpperCase();
    const isHighRTO = HIGH_RTO_STATES.includes(stateName);

    // Display result
    displayResult(pincodeData, isHighRTO);
}

// Validate pincode using India Post API
async function validatePincodeWithAPI(pincode) {
    try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        const data = await response.json();
        
        if (data && data[0] && data[0].Status === 'Success') {
            return true;
        }
        return false;
    } catch (error) {
        console.error('API Error:', error);
        return false;
    }
}

// Display result
function displayResult(data, isHighRTO) {
    const resultDiv = document.getElementById('result');
    
    let statusClass, statusIcon, statusText, statusMessage;
    
    if (isHighRTO) {
        statusClass = 'high-rto';
        statusIcon = '🔴';
        statusText = 'High RTO State';
        statusMessage = 'This pincode belongs to a high RTO state. Vehicle registration costs are typically higher in this state.';
    } else {
        statusClass = 'moderate-rto';
        statusIcon = '🟢';
        statusText = 'Moderate/Low RTO State';
        statusMessage = 'This pincode belongs to a moderate to low RTO state. Vehicle registration costs are relatively lower in this state.';
    }

    resultDiv.innerHTML = `
        <div class="result-title">
            <span class="icon">${statusIcon}</span>
            <span>${statusText}</span>
        </div>
        <div class="result-details">
            <p>${statusMessage}</p>
            <div class="detail-row">
                <span class="detail-label">Pincode:</span> ${data.Pincode}
            </div>
            <div class="detail-row">
                <span class="detail-label">District:</span> ${data.district}
            </div>
            <div class="detail-row">
                <span class="detail-label">State:</span> ${data.state}
            </div>
        </div>
    `;

    resultDiv.classList.add('show', statusClass);
}

// Show error message
function showError(message) {
    const resultDiv = document.getElementById('result');
    resultDiv.innerHTML = `
        <div class="result-title">
            <span class="icon">❌</span>
            <span>Error</span>
        </div>
        <div class="result-details">
            <p>${message}</p>
        </div>
    `;
    resultDiv.classList.add('show', 'error');
}

// Allow Enter key to trigger check
document.getElementById('pincode').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        checkRTO();
    }
});

// Allow only numbers in pincode input
document.getElementById('pincode').addEventListener('input', function(e) {
    this.value = this.value.replace(/[^0-9]/g, '');
});
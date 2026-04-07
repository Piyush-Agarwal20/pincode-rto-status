// Pincode database loaded from JSON file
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
    
    return pincodeDatabase.find(item => {
        return item.pincode === pincode
    }
    );
}

// Validate pincode using Indian Postal API
async function validatePincodeWithAPI(pincode) {
    try {
        const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
        const data = await response.json();
        
        if (data && data[0] && data[0].Status === 'Success' && data[0].PostOffice && data[0].PostOffice.length > 0) {
            // Return the first post office data
            const postOffice = data[0].PostOffice[0];
            return {
                success: true,
                data: {
                    pincode: pincode,
                    district: postOffice.District || postOffice.Block || 'Unknown',
                    state: postOffice.State || 'Unknown',
                    region: postOffice.Region || 'Unknown',
                    division: postOffice.Division || 'Unknown',
                    postOfficeName: postOffice.Name || 'Unknown',
                    country: postOffice.Country || 'India'
                }
            };
        }
        return { success: false };
    } catch (error) {
        console.error('API Error:', error);
        return { success: false };
    }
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

    try {
        // First, check if pincode exists in our HIGH RTO database (JSON file)
        const localData = findPincodeData(pincode);
        
        // CRITICAL LOGIC: If pincode is in JSON database, it's HIGH RTO
        // If NOT in JSON database, it's LOW/MODERATE RTO
        const isHighRTO = localData !== undefined && localData !== null;
        
        // Now validate with Indian Postal API for real-time data
        const apiResult = await validatePincodeWithAPI(pincode);
        
        loader.classList.remove('show');
        checkBtn.disabled = false;
        
        if (apiResult.success) {
            // Use API data for display, but RTO status is based on JSON database presence
            displayResult(apiResult.data, isHighRTO, true);
        } else if (localData) {
            // API failed but we have local data - it's HIGH RTO
            displayResult(localData, true, false);
        } else {
            // Not in database and API also failed
            showError('Invalid pincode. This pincode does not exist in India. Please verify and try again.');
        }
    } catch (error) {
        loader.classList.remove('show');
        checkBtn.disabled = false;
        showError('Unable to validate pincode. Please check your internet connection and try again.');
        console.error('Error:', error);
    }
}

// Display result
function displayResult(data, isHighRTO, fromAPI) {
    const resultDiv = document.getElementById('result');
    
    let statusClass, statusIcon, statusText, statusMessage;
    
    // CORRECTED LOGIC: isHighRTO means it's in JSON database = HIGH RTO
    if (isHighRTO) {
        statusClass = 'high-rto';
        statusIcon = '🔴';
        statusText = 'High RTO State';
        statusMessage = 'This pincode is in a HIGH RTO state. Vehicle registration costs are typically HIGHER in this region.';
    } else {
        statusClass = 'moderate-rto';
        statusIcon = '🟢';
        statusText = 'Low/Moderate RTO State';
        statusMessage = 'This pincode is in a LOW/MODERATE RTO state. Vehicle registration costs are typically LOWER in this region.';
    }

    let additionalInfo = '';
    if (fromAPI && data.postOfficeName) {
        additionalInfo = `
            <div class="detail-row">
                <span class="detail-label">Post Office:</span> ${data.postOfficeName}
            </div>
            <div class="detail-row">
                <span class="detail-label">Region:</span> ${data.region}
            </div>
            <div class="detail-row">
                <span class="detail-label">Division:</span> ${data.division}
            </div>
        `;
    }

    const dataSource = fromAPI 
        ? '<p style="font-size: 12px; color: #888; margin-top: 10px;">✓ Verified with Indian Postal Service API</p>' 
        : '<p style="font-size: 12px; color: #888; margin-top: 10px;">ℹ Data from local database</p>';

    resultDiv.innerHTML = `
        <div class="result-title">
            <span class="icon">${statusIcon}</span>
            <span>${statusText}</span>
        </div>
        <div class="result-details">
            <p>${statusMessage}</p>
            <div class="detail-row">
                <span class="detail-label">Pincode:</span> ${data.pincode}
            </div>
            <div class="detail-row">
                <span class="detail-label">District:</span> ${data.district}
            </div>
            <div class="detail-row">
                <span class="detail-label">State:</span> ${data.state}
            </div>
            ${additionalInfo}
            ${dataSource}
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

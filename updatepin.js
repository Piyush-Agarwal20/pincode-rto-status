const fs = require("fs");
const path = require("path");

const filePath = path.join(__dirname, "pincodes.json");

// Read file
const rawData = fs.readFileSync(filePath, "utf8");
const jsonData = JSON.parse(rawData);

// Update Pincode to string
const updatedData = jsonData.map(item => {
  const { Pincode, ...rest } = item; // 👈 removes "Pincode"

  return {
    ...rest,
    state: item.StateName,
    pincode: Pincode, // converted to lowercase key
  };
});
// Write back to same file
fs.writeFileSync(
  filePath,
  JSON.stringify(updatedData, null, 2),
  "utf8"
);

console.log("✅ pincode.json updated successfully");

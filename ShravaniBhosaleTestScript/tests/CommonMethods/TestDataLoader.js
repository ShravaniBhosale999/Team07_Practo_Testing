const fs = require('fs');
const path = require('path');

function loadDoctorSearchData() {
  const dataFilePath = path.resolve(__dirname, '..', 'TestData', 'doctorSearchData.json');
  const rawContent = fs.readFileSync(dataFilePath, 'utf8');
  return JSON.parse(rawContent);
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeSearchTerm(rawInput) {
  return rawInput.trim().toLowerCase();
}

module.exports = {
  loadDoctorSearchData,
  escapeRegExp,
  normalizeSearchTerm,
};

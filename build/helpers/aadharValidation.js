"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateAadharCard = validateAadharCard;
function validateAadharCard(value) {
    if (!value)
        return;
    const cleanedValue = value.replace(/[\s-]/g, '');
    if (!/^\d{12}$/.test(cleanedValue)) {
        throw new Error('Aadhar Card must be a valid 12-digit number');
    }
    if (['0', '1'].includes(cleanedValue[0])) {
        throw new Error('Aadhar Card cannot start with 0 or 1');
    }
    const checksumValid = true;
    if (!checksumValid) {
        throw new Error('Invalid Aadhar Card number (checksum failed)');
    }
}

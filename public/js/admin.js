"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
// --- File Upload Logic ---
const fileInput = document.getElementById('ea-file-input');
const uploadBtn = document.getElementById('upload-btn');
const uploadStatus = document.getElementById('upload-status');
uploadBtn.addEventListener('click', () => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const file = (_a = fileInput.files) === null || _a === void 0 ? void 0 : _a[0];
    if (!file) {
        uploadStatus.textContent = "Please select a file to upload.";
        uploadStatus.style.color = "var(--accent-red)";
        return;
    }
    uploadStatus.textContent = `Uploading ${file.name}...`;
    uploadStatus.style.color = "var(--accent-gold)";
    uploadBtn.disabled = true;
    try {
        const storageRef = firebase.storage().ref();
        // This is the key path. Every time you upload, it overwrites the same file.
        // This way, the dashboard download link (which points to this path) is always the latest version.
        const fileRef = storageRef.child('ea/latest_khenzho_ea.zip');
        const snapshot = yield fileRef.put(file);
        uploadStatus.textContent = `SUCCESS: File uploaded! ${file.name} is now the latest version.`;
        uploadStatus.style.color = "var(--accent-green)";
        uploadBtn.disabled = false;
    }
    catch (error) {
        uploadStatus.textContent = `Upload Error: ${error.message}`;
        uploadStatus.style.color = "var(--accent-red)";
        uploadBtn.disabled = false;
    }
}));

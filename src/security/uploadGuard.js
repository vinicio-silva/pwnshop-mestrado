/**
 * Product upload guards (R06 / RS03).
 * Secure: basename-only filenames + magic-byte image validation.
 */
const path = require('path');
const fs = require('fs');

const JPEG = Buffer.from([0xff, 0xd8, 0xff]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const GIF87 = Buffer.from('GIF87a');
const GIF89 = Buffer.from('GIF89a');
const WEBP_RIFF = Buffer.from('RIFF');
const WEBP_WEBP = Buffer.from('WEBP');

function startsWith(buf, sig) {
    if (!Buffer.isBuffer(buf) || buf.length < sig.length) return false;
    return buf.subarray(0, sig.length).equals(sig);
}

function isAllowedImageBuffer(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
    if (startsWith(buffer, JPEG)) return true;
    if (startsWith(buffer, PNG)) return true;
    if (startsWith(buffer, GIF87) || startsWith(buffer, GIF89)) return true;
    if (startsWith(buffer, WEBP_RIFF) && buffer.subarray(8, 12).equals(WEBP_WEBP)) return true;
    return false;
}

function extensionForBuffer(buffer) {
    if (startsWith(buffer, JPEG)) return '.jpg';
    if (startsWith(buffer, PNG)) return '.png';
    if (startsWith(buffer, GIF87) || startsWith(buffer, GIF89)) return '.gif';
    if (startsWith(buffer, WEBP_RIFF) && buffer.subarray(8, 12).equals(WEBP_WEBP)) return '.webp';
    return '';
}

/**
 * Collapse to basename, strip unsafe chars, force extension from magic bytes when possible.
 */
function sanitizeFilename(originalName, buffer) {
    const base = path.basename(String(originalName == null ? 'file' : originalName));
    const safeStem = base.replace(/[^a-zA-Z0-9._-]/g, '_').replace(/^\.+/, '') || 'file';
    const withoutExt = safeStem.replace(/\.[^.]+$/, '') || 'file';
    const ext = buffer ? extensionForBuffer(buffer) : path.extname(safeStem).toLowerCase();
    const allowedExt = ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext) ? ext : (ext || '.bin');
    const finalExt = buffer && extensionForBuffer(buffer) ? extensionForBuffer(buffer) : allowedExt;
    return `${Date.now()}-${withoutExt}${finalExt === '.jpeg' ? '.jpg' : finalExt}`;
}

function assertSafeUpload(originalName, buffer) {
    if (!isAllowedImageBuffer(buffer)) {
        return { ok: false, error: 'Only real image files are allowed (jpeg, png, gif, webp)' };
    }
    const filename = sanitizeFilename(originalName, buffer);
    if (filename.includes('..') || /[/\\]/.test(filename)) {
        return { ok: false, error: 'Invalid filename' };
    }
    return { ok: true, filename };
}

function removeUploadedFile(filePath) {
    try {
        if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch (_) { /* ignore */ }
}

module.exports = {
    sanitizeFilename,
    isAllowedImageBuffer,
    assertSafeUpload,
    removeUploadedFile,
    pathBasename: path.basename
};

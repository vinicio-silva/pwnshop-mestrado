/**
 * Storefront theme / preview input handling (R10 / RS01).
 * Secure: no dynamic EJS from seller input — theme allowlist only.
 */
const ALLOWED_THEME_KEYS = ['primaryColor', 'secondaryColor', 'fontFamily', 'layout'];
const COLOR_RE = /^#[0-9A-Fa-f]{6}$/;
const FONT_ALLOW = ['system-ui', 'Georgia', 'Arial', 'Helvetica', 'monospace'];
const LAYOUT_ALLOW = ['grid', 'list', 'compact'];

function isThemeObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateTheme(theme) {
    if (!isThemeObject(theme)) {
        return { ok: false, error: 'Theme must be an object' };
    }
    const out = {};
    for (const key of Object.keys(theme)) {
        if (!ALLOWED_THEME_KEYS.includes(key)) {
            return { ok: false, error: `Theme key not allowed: ${key}` };
        }
    }
    if (theme.primaryColor !== undefined) {
        if (!COLOR_RE.test(theme.primaryColor)) return { ok: false, error: 'Invalid primaryColor' };
        out.primaryColor = theme.primaryColor;
    }
    if (theme.secondaryColor !== undefined) {
        if (!COLOR_RE.test(theme.secondaryColor)) return { ok: false, error: 'Invalid secondaryColor' };
        out.secondaryColor = theme.secondaryColor;
    }
    if (theme.fontFamily !== undefined) {
        if (!FONT_ALLOW.includes(theme.fontFamily)) return { ok: false, error: 'Invalid fontFamily' };
        out.fontFamily = theme.fontFamily;
    }
    if (theme.layout !== undefined) {
        if (!LAYOUT_ALLOW.includes(theme.layout)) return { ok: false, error: 'Invalid layout' };
        out.layout = theme.layout;
    }
    return { ok: true, theme: out };
}

function looksLikeEjs(template) {
    return /<%[\s\S]*?%>/.test(template) || /<%[=_-]?/.test(template) || /[-_]?%>/.test(template);
}

/**
 * Secure processing: theme objects validated; plain text without EJS markers
 * may be stored as a static tagline; any EJS delimiter is rejected.
 */
function processStorefrontInput(input) {
    if (isThemeObject(input)) {
        const validated = validateTheme(input);
        if (!validated.ok) return validated;
        return { ok: true, theme: validated.theme, mode: 'theme' };
    }

    const template = String(input == null ? '' : input);
    if (!template.trim()) {
        return { ok: true, tagline: '', mode: 'static' };
    }

    if (looksLikeEjs(template)) {
        return {
            ok: false,
            error: 'Dynamic templates are not allowed. Use theme settings (colors, font, layout) only.'
        };
    }

    // Cap length to avoid abusive payloads; plain text tagline only.
    if (template.length > 500) {
        return { ok: false, error: 'Tagline too long (max 500 characters)' };
    }

    return { ok: true, tagline: template, mode: 'static' };
}

function themeToInlineStyle(theme) {
    if (!theme) return '';
    const parts = [];
    if (theme.primaryColor) parts.push(`--store-primary:${theme.primaryColor}`);
    if (theme.secondaryColor) parts.push(`--store-secondary:${theme.secondaryColor}`);
    if (theme.fontFamily) parts.push(`font-family:${theme.fontFamily}, system-ui, sans-serif`);
    return parts.join(';');
}

module.exports = {
    ALLOWED_THEME_KEYS,
    validateTheme,
    processStorefrontInput,
    themeToInlineStyle,
    looksLikeEjs
};

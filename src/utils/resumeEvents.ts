// The resume dialog lives on the main page and is opened from several sections.
export const warmResumeCaptcha = () => window.dispatchEvent(new CustomEvent('warmResumeCaptcha'));
export const openResume = () => window.dispatchEvent(new CustomEvent('openResume'));

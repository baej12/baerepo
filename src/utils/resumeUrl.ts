const RESUME_URL_RESPONSE_KEYS = ['url', 'resumeUrl', 'resume_url', 'downloadUrl', 'download_url'] as const;

export const parseResumeUrl = (payload: unknown): string | null => {
    if (typeof payload === 'string') {
        const trimmed = payload.trim();
        return trimmed.startsWith('https://') ? trimmed : null;
    }

    if (payload && typeof payload === 'object') {
        const record = payload as Record<string, unknown>;
        for (const key of RESUME_URL_RESPONSE_KEYS) {
            const value = record[key];
            if (typeof value === 'string') {
                const trimmed = value.trim();
                if (trimmed.startsWith('https://')) {
                    return trimmed;
                }
            }
        }
    }

    return null;
};

import React, { useEffect, useRef, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { PdfViewer } from '../PdfViewer/PdfViewer';
import { PageScrollPosition, capturePageScrollPosition, restorePageScrollPosition } from '../../utils/pageScroll';
import { parseResumeUrl } from '../../utils/resumeUrl';
import { TURNSTILE_ORIGIN, addPreconnect, loadTurnstileScript } from '../../utils/turnstile';

interface ResumeAccessProps {
    endpoint: string;
    onOpenChange: (isOpen: boolean) => void;
}

/** CAPTCHA dialog and PDF viewer, opened by the `openResume` window event. */
export const ResumeAccess: React.FC<ResumeAccessProps> = ({ endpoint, onOpenChange }) => {
    const [showPdfViewer, setShowPdfViewer] = useState<boolean>(false);
    const [showResumeCaptcha, setShowResumeCaptcha] = useState<boolean>(false);
    const [resumeViewerUrl, setResumeViewerUrl] = useState<string>('');
    const [captchaToken, setCaptchaToken] = useState<string>('');
    const [resumeRequestError, setResumeRequestError] = useState<string>('');
    const [isCaptchaWidgetReady, setIsCaptchaWidgetReady] = useState<boolean>(false);
    const [isResumeRequestPending, setIsResumeRequestPending] = useState<boolean>(false);
    const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
    const turnstileWidgetIdRef = useRef<string | null>(null);
    const resumeScrollPositionRef = useRef<PageScrollPosition | null>(null);
    const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';
    const hasTurnstileSiteKey = turnstileSiteKey.trim().length > 0;

    const requestResumeUrl = async () => {
        if (!captchaToken) {
            setResumeRequestError('Please complete the CAPTCHA challenge first.');
            return;
        }

        setResumeRequestError('');
        setIsResumeRequestPending(true);

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ captchaToken }),
            });

            if (!response.ok) {
                throw new Error(`Resume endpoint failed with status ${response.status}.`);
            }

            const contentType = response.headers.get('content-type') || '';
            let urlFromResponse: string | null = null;

            if (contentType.includes('application/json')) {
                const payload = await response.json();
                urlFromResponse = parseResumeUrl(payload);
            } else {
                const text = await response.text();
                urlFromResponse = parseResumeUrl(text);
                if (!urlFromResponse) {
                    try {
                        const payload = JSON.parse(text);
                        urlFromResponse = parseResumeUrl(payload);
                    } catch (e) {
                        urlFromResponse = null;
                    }
                }
            }

            if (!urlFromResponse) {
                throw new Error('No resume URL was found in the endpoint response.');
            }

            setResumeViewerUrl(urlFromResponse);
            setShowResumeCaptcha(false);
            setShowPdfViewer(true);
        } catch (e) {
            // Turnstile tokens are single-use, so a retry needs a new one.
            setCaptchaToken('');
            if (turnstileWidgetIdRef.current) {
                window.turnstile?.reset(turnstileWidgetIdRef.current);
            }
            setResumeRequestError('Unable to verify challenge or load resume. Please try again.');
        } finally {
            setIsResumeRequestPending(false);
        }
    };

    useEffect(() => {
        if (!hasTurnstileSiteKey) {
            return;
        }

        addPreconnect(TURNSTILE_ORIGIN);

        try {
            addPreconnect(new URL(endpoint).origin);
        } catch (e) {}

        const preloadTimer = window.setTimeout(() => {
            loadTurnstileScript().catch(() => {});
        }, 300);

        return () => window.clearTimeout(preloadTimer);
    }, [hasTurnstileSiteKey, endpoint]);

    // Listen for custom event to open resume
    useEffect(() => {
        const warmResumeCaptcha = () => {
            if (hasTurnstileSiteKey) {
                loadTurnstileScript().catch(() => {});
            }
        };

        const handleOpenResume = () => {
            if (!resumeScrollPositionRef.current) {
                resumeScrollPositionRef.current = capturePageScrollPosition();
            }

            flushSync(() => {
                setCaptchaToken('');
                setResumeRequestError('');
                setIsCaptchaWidgetReady(false);
                setIsResumeRequestPending(false);
                setShowPdfViewer(false);
                setShowResumeCaptcha(true);
            });

            warmResumeCaptcha();
        };

        window.addEventListener('warmResumeCaptcha', warmResumeCaptcha as EventListener);
        window.addEventListener('openResume', handleOpenResume as EventListener);
        return () => {
            window.removeEventListener('warmResumeCaptcha', warmResumeCaptcha as EventListener);
            window.removeEventListener('openResume', handleOpenResume as EventListener);
        };
    }, [hasTurnstileSiteKey]);

    useEffect(() => {
        if (!showResumeCaptcha || !hasTurnstileSiteKey) {
            return;
        }

        const renderTurnstile = () => {
            if (!window.turnstile || !turnstileContainerRef.current) {
                return;
            }

            if (turnstileWidgetIdRef.current) {
                window.turnstile.remove(turnstileWidgetIdRef.current);
                turnstileWidgetIdRef.current = null;
            }

            turnstileWidgetIdRef.current = window.turnstile.render(turnstileContainerRef.current, {
                sitekey: turnstileSiteKey,
                theme: 'dark',
                callback: (token: string) => {
                    setCaptchaToken(token);
                    setResumeRequestError('');
                },
                'expired-callback': () => {
                    setCaptchaToken('');
                    setResumeRequestError('CAPTCHA expired. Please complete it again.');
                },
                'error-callback': () => {
                    setCaptchaToken('');
                    setResumeRequestError('CAPTCHA failed to load. Please refresh and try again.');
                },
            });
            setIsCaptchaWidgetReady(true);
        };

        if (window.turnstile) {
            renderTurnstile();
            return;
        }

        let isCanceled = false;
        loadTurnstileScript()
            .then(() => {
                if (!isCanceled) {
                    renderTurnstile();
                }
            })
            .catch(() => {
                if (!isCanceled) {
                    setResumeRequestError('CAPTCHA failed to load. Please refresh and try again.');
                }
            });

        return () => {
            isCanceled = true;
        };
    }, [showResumeCaptcha, hasTurnstileSiteKey, turnstileSiteKey]);

    useEffect(() => {
        if (showResumeCaptcha) {
            const previousBodyOverflow = document.body.style.overflow;
            const previousHtmlOverflow = document.documentElement.style.overflow;
            const themeColorMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
            const previousThemeColor = themeColorMeta?.getAttribute('content') ?? null;

            if (!resumeScrollPositionRef.current) {
                resumeScrollPositionRef.current = capturePageScrollPosition();
            }

            try {
                document.body.classList.add('resume-captcha-open');
                document.documentElement.classList.add('resume-captcha-open');
                document.body.style.overflow = 'hidden';
                document.documentElement.style.overflow = 'hidden';
                themeColorMeta?.setAttribute('content', '#10292e');
                restorePageScrollPosition(resumeScrollPositionRef.current);
                requestAnimationFrame(() => {
                    if (resumeScrollPositionRef.current) {
                        restorePageScrollPosition(resumeScrollPositionRef.current);
                    }
                });
            } catch (e) {}

            return () => {
                try {
                    document.body.classList.remove('resume-captcha-open');
                    document.documentElement.classList.remove('resume-captcha-open');
                    document.body.style.overflow = previousBodyOverflow;
                    document.documentElement.style.overflow = previousHtmlOverflow;
                    if (themeColorMeta && previousThemeColor) {
                        themeColorMeta.setAttribute('content', previousThemeColor);
                    }
                } catch (e) {}
            };
        }

        return;
    }, [showResumeCaptcha]);

    useEffect(() => {
        if (showPdfViewer) {
            if (!resumeScrollPositionRef.current) {
                resumeScrollPositionRef.current = capturePageScrollPosition();
            } else {
                restorePageScrollPosition(resumeScrollPositionRef.current);
            }
        }
    }, [showPdfViewer]);

    const restoreResumeScrollPosition = () => {
        const savedPosition = resumeScrollPositionRef.current;
        resumeScrollPositionRef.current = null;

        if (!savedPosition) {
            return;
        }

        requestAnimationFrame(() => {
            restorePageScrollPosition(savedPosition);
        });
    };

    useEffect(() => {
        if (showResumeCaptcha) {
            return;
        }

        if (turnstileWidgetIdRef.current && window.turnstile) {
            window.turnstile.remove(turnstileWidgetIdRef.current);
            turnstileWidgetIdRef.current = null;
        }
    }, [showResumeCaptcha]);

    const isOpen = showResumeCaptcha || showPdfViewer;
    useEffect(() => {
        onOpenChange(isOpen);
    }, [isOpen, onOpenChange]);

    const closeCaptcha = () => {
        setShowResumeCaptcha(false);
        restoreResumeScrollPosition();
    };

    const closeCaptchaRef = useRef(closeCaptcha);
    useEffect(() => {
        closeCaptchaRef.current = closeCaptcha;
    });

    useEffect(() => {
        if (!showResumeCaptcha || isResumeRequestPending) return;

        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') closeCaptchaRef.current();
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [showResumeCaptcha, isResumeRequestPending]);

    return (
        <>
        {showResumeCaptcha && createPortal((
            <div className="resume-captcha-overlay" role="dialog" aria-modal="true" aria-label="Resume access verification">
                <div className="resume-captcha-modal">
                    <h3>Verify Before Viewing Resume</h3>
                    <p>Please complete the CAPTCHA challenge to continue.</p>

                    {hasTurnstileSiteKey ? (
                        <div className="resume-captcha-widget">
                            {isResumeRequestPending ? (
                                <div className="resume-captcha-loading resume-captcha-loading--pending" aria-live="polite">
                                    <span className="resume-captcha-loading-ring" aria-hidden="true" />
                                    Loading resume...
                                </div>
                            ) : !isCaptchaWidgetReady && (
                                <div className="resume-captcha-loading" aria-live="polite">
                                    Loading verification...
                                </div>
                            )}
                            <div
                                ref={turnstileContainerRef}
                                className={isResumeRequestPending ? 'resume-captcha-widget-hidden' : undefined}
                            />
                        </div>
                    ) : (
                        <p className="resume-captcha-error">
                            CAPTCHA is not configured yet. Set VITE_TURNSTILE_SITE_KEY to enable protected resume access.
                        </p>
                    )}

                    {resumeRequestError && <p className="resume-captcha-error">{resumeRequestError}</p>}

                    <div className="resume-captcha-actions">
                        <button
                            type="button"
                            className="resume-captcha-button secondary"
                            onClick={closeCaptcha}
                            disabled={isResumeRequestPending}
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            className="resume-captcha-button primary"
                            onClick={requestResumeUrl}
                            disabled={!hasTurnstileSiteKey || !captchaToken || isResumeRequestPending}
                        >
                            {isResumeRequestPending ? 'Verifying...' : 'Continue'}
                        </button>
                    </div>
                </div>
            </div>
        ), document.body)}
        {showPdfViewer && createPortal((
            <PdfViewer 
                url={resumeViewerUrl}
                onClose={() => {
                    setShowPdfViewer(false);
                    setResumeViewerUrl('');
                    restoreResumeScrollPosition();
                }}
            />
        ), document.body)}
        </>
    );
};

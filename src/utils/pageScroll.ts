// Depending on viewport and route, either the document or the route shell scrolls,
// so positions are captured and restored for all of them.
export const getRouteScrollContainer = () => document.querySelector('.App-route-shell') as HTMLElement | null;

export type PageScrollPosition = {
    top: number;
    left: number;
    windowTop: number;
    windowLeft: number;
    bodyTop: number;
    bodyLeft: number;
    documentTop: number;
    documentLeft: number;
    routeShellTop: number;
    routeShellLeft: number;
};

export const capturePageScrollPosition = (): PageScrollPosition => {
    const routeShell = getRouteScrollContainer();
    const windowTop = window.scrollY;
    const windowLeft = window.scrollX;
    const bodyTop = document.body.scrollTop;
    const bodyLeft = document.body.scrollLeft;
    const documentTop = document.documentElement.scrollTop;
    const documentLeft = document.documentElement.scrollLeft;
    const routeShellTop = routeShell?.scrollTop || 0;
    const routeShellLeft = routeShell?.scrollLeft || 0;

    return {
        top: Math.max(windowTop, bodyTop, documentTop, routeShellTop),
        left: Math.max(windowLeft, bodyLeft, documentLeft, routeShellLeft),
        windowTop,
        windowLeft,
        bodyTop,
        bodyLeft,
        documentTop,
        documentLeft,
        routeShellTop,
        routeShellLeft,
    };
};

export const restorePageScrollPosition = (position: PageScrollPosition) => {
    const routeShell = getRouteScrollContainer();

    window.scrollTo({ top: position.windowTop || position.top, left: position.windowLeft || position.left, behavior: 'auto' });
    document.body.scrollTo({ top: position.bodyTop || position.top, left: position.bodyLeft || position.left, behavior: 'auto' });
    document.documentElement.scrollTo({ top: position.documentTop || position.top, left: position.documentLeft || position.left, behavior: 'auto' });
    routeShell?.scrollTo({ top: position.routeShellTop || position.top, left: position.routeShellLeft || position.left, behavior: 'auto' });
};

// app/dashboard/admin/users/menuPosition.js

export const MENU_WIDTH = 224;
export const MENU_HEIGHT_ESTIMATE = 320;
export const GAP = 8;
export const EDGE = 12;
export const CLOSE_DELAY = 160;

// محاسبه موقعیت منو نسبت به دکمه (بالا یا پایین، بدون بیرون زدن از صفحه)
export function computePosition(rect) {
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp =
        spaceBelow < MENU_HEIGHT_ESTIMATE + GAP + EDGE &&
        rect.top > MENU_HEIGHT_ESTIMATE;

    const left = Math.min(
        Math.max(EDGE, rect.left),
        window.innerWidth - MENU_WIDTH - EDGE,
    );
    const originX = rect.left + rect.width / 2 - left;

    return {
        left,
        ...(openUp
            ? { bottom: window.innerHeight - rect.top + GAP }
            : { top: rect.bottom + GAP }),
        transformOrigin: `${originX}px ${openUp ? "bottom" : "top"}`,
    };
}

export const palette = ['#ec4899', '#8b5cf6', '#f97316', '#14b8a6', '#3b82f6', '#f59e0b'];

export const accent = (i) => palette[i % palette.length];

export function serviceIcon(name = '') {
    const n = name.toLowerCase();
    if (n.includes('color') || n.includes('colour') || n.includes('dye')) return '🎨';
    if (n.includes('hair') || n.includes('cut') || n.includes('style')) return '💇';
    if (n.includes('facial') || n.includes('skin')) return '🧖';
    if (n.includes('nail') || n.includes('manicure') || n.includes('pedicure')) return '💅';
    if (n.includes('makeup') || n.includes('bridal')) return '💄';
    if (n.includes('massage') || n.includes('spa')) return '💆';
    return '✨';
}

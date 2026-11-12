// Antigüedad máxima (en meses) de un comentario para que sea visible.
// Se configura con la variable de entorno COMMENT_MAX_AGE_MONTHS (default: 6).
const DEFAULT_MAX_AGE_MONTHS = 6;

const getMaxAgeMonths = () => {
    const raw = process.env.COMMENT_MAX_AGE_MONTHS;
    if (raw === undefined || raw.trim() === '') return DEFAULT_MAX_AGE_MONTHS;
    const months = Number(raw);
    return Number.isInteger(months) && months >= 0 ? months : DEFAULT_MAX_AGE_MONTHS;
};

// Fecha límite: los comentarios anteriores a esta fecha NO se muestran.
const commentCutoff = (now = new Date()) => {
    const cutoff = new Date(now);
    const day = cutoff.getDate();
    cutoff.setDate(1);                                   // evita desbordes (31 de marzo - 1 mes)
    cutoff.setMonth(cutoff.getMonth() - getMaxAgeMonths());
    const lastDay = new Date(cutoff.getFullYear(), cutoff.getMonth() + 1, 0).getDate();
    cutoff.setDate(Math.min(day, lastDay));
    return cutoff;
};

module.exports = { getMaxAgeMonths, commentCutoff };

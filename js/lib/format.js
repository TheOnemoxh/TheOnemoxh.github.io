// Formatting in Colombian Spanish.
const nf = new Intl.NumberFormat("es-CO");
const df = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", year: "numeric" });

export const number = (n) => nf.format(n);

// Round to a readable figure: 59 905 -> "60.000".
export const about = (n) => {
  const step = n >= 10000 ? 1000 : n >= 1000 ? 100 : 10;
  return nf.format(Math.round(n / step) * step);
};

export const date = (iso) => (iso ? df.format(new Date(iso)) : "");

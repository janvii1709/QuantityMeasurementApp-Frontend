// =============================================
// QMA - data.js  |  4 Categories Only
// Length, Mass/Weight, Temperature, Volume
// =============================================

const CATEGORIES = [
  { id: "length",      name: "Length",         icon: "📏", desc: "mm, cm, m, km, inch, foot, yard, mile" },
  { id: "mass",        name: "Mass / Weight",  icon: "⚖️", desc: "mg, g, kg, tonne, ounce, pound" },
  { id: "temperature", name: "Temperature",    icon: "🌡️", desc: "Celsius, Fahrenheit, Kelvin" },
  { id: "volume",      name: "Volume",         icon: "🧪", desc: "mL, L, m³, gallon, pint" }
];

const UNITS = {
  length: [
    { id: "mm", label: "Millimeter (mm)" },
    { id: "cm", label: "Centimeter (cm)" },
    { id: "m",  label: "Meter (m)" },
    { id: "km", label: "Kilometer (km)" },
    { id: "in", label: "Inch (in)" },
    { id: "ft", label: "Foot (ft)" },
    { id: "yd", label: "Yard (yd)" },
    { id: "mi", label: "Mile (mi)" }
  ],
  mass: [
    { id: "mg", label: "Milligram (mg)" },
    { id: "g",  label: "Gram (g)" },
    { id: "kg", label: "Kilogram (kg)" },
    { id: "t",  label: "Tonne (t)" },
    { id: "oz", label: "Ounce (oz)" },
    { id: "lb", label: "Pound (lb)" }
  ],
  temperature: [
    { id: "C", label: "Celsius (°C)" },
    { id: "F", label: "Fahrenheit (°F)" },
    { id: "K", label: "Kelvin (K)" }
  ],
  volume: [
    { id: "ml",  label: "Milliliter (mL)" },
    { id: "l",   label: "Liter (L)" },
    { id: "m3",  label: "Cubic Meter (m³)" },
    { id: "gal", label: "Gallon (gal)" },
    { id: "pt",  label: "Pint (pt)" }
  ]
};

// Conversion factors → base unit
const CONVERSION_FACTORS = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
  mass:   { mg: 0.000001, g: 0.001, kg: 1, t: 1000, oz: 0.0283495, lb: 0.453592 },
  volume: { ml: 0.001, l: 1, m3: 1000, gal: 3.78541, pt: 0.473176 }
  // temperature handled separately
};

function convertTemperature(value, from, to) {
  let celsius;
  if (from === "C") celsius = value;
  else if (from === "F") celsius = (value - 32) * 5 / 9;
  else if (from === "K") celsius = value - 273.15;

  if (to === "C") return celsius;
  if (to === "F") return celsius * 9 / 5 + 32;
  if (to === "K") return celsius + 273.15;
}

function convertValue(value, from, to, category) {
  if (category === "temperature") return convertTemperature(value, from, to);
  const factors = CONVERSION_FACTORS[category];
  return (value * factors[from]) / factors[to];
}

function formatResult(value) {
  if (Math.abs(value) < 0.0001 || Math.abs(value) > 1e10) return value.toExponential(6);
  return parseFloat(value.toFixed(8)).toString();
}

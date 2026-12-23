"use strict";

/* Mock-up only. These sites are examples, not live data. business, place, longitude, latitude */
const LONDON = [
  ["Restaurant Associates", "Canary Wharf", -0.0195, 51.5050],
  ["Restaurant Associates", "Bishopsgate", -0.0805, 51.5175],
  ["Restaurant Associates", "Moorgate", -0.0950, 51.5190],
  ["Restaurant Associates", "Holborn", -0.1180, 51.5175],
  ["Restaurant Associates", "South Bank", -0.1050, 51.5040],
  ["Eurest", "Fenchurch Street", -0.0780, 51.5115],
  ["Eurest", "Paddington", -0.1760, 51.5165],
  ["Eurest", "Victoria", -0.1430, 51.4965],
  ["Eurest", "King's Cross", -0.1240, 51.5320],
  ["Chartwells", "Euston", -0.1420, 51.5260],
];

const OUTSIDE = [
  ["Eurest", "Leeds", -1.55, 53.80], ["Eurest", "Glasgow", -4.25, 55.86],
  ["Eurest", "Birmingham", -1.89, 52.45], ["Eurest", "Dublin", -6.26, 53.35],
  ["Eurest", "Southampton", -1.30, 51.00], ["Eurest", "Norwich", 1.20, 52.55],
  ["Restaurant Associates", "Edinburgh", -3.19, 55.95],
  ["Restaurant Associates", "Belfast", -5.93, 54.60],
  ["Restaurant Associates", "Cork", -8.47, 51.90],
  ["ESS", "Aberdeen", -2.10, 57.15], ["ESS", "Plymouth", -4.14, 50.45], ["ESS", "Newcastle", -1.61, 54.97],
  ["Levy", "Cardiff", -3.30, 51.55], ["Chartwells", "Liverpool", -2.80, 53.42],
];

/* The River Thames from Hammersmith to Woolwich, for bearings on the London close-up. */
const THAMES = [
  [-0.245, 51.490], [-0.230, 51.488], [-0.222, 51.473], [-0.212, 51.466], [-0.190, 51.465],
  [-0.176, 51.481], [-0.150, 51.485], [-0.128, 51.486], [-0.122, 51.500], [-0.118, 51.508],
  [-0.104, 51.5095], [-0.088, 51.508], [-0.075, 51.505], [-0.060, 51.503], [-0.048, 51.507],
  [-0.032, 51.509], [-0.028, 51.500], [-0.030, 51.492], [-0.018, 51.486], [-0.004, 51.485],
  [0.000, 51.492], [-0.002, 51.502], [0.008, 51.508], [0.020, 51.500], [0.035, 51.498], [0.060, 51.495],
];

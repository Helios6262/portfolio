// Web Mercator in the frame of the places map (lib/map-frame.json): lon/lat -> frame units.
// Mercator keeps shapes true at every zoom, so street images and pins line up from the world down to a street.
import f from "./map-frame.json";
const R = Math.PI / 180;
export const PER_RAD = f.W / ((f.lon1 - f.lon0) * R); // frame units per radian of longitude
const m = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * R) / 2));
export const X = (lon: number) => ((lon - f.lon0) * R) * PER_RAD;
export const Y = (lat: number) => f.H / 2 - (m(lat) - m(f.latC)) * PER_RAD;
export const lonOf = (x: number) => f.lon0 + x / PER_RAD / R;
export const latOf = (y: number) => (2 * Math.atan(Math.exp((f.H / 2 - y) / PER_RAD + m(f.latC))) - Math.PI / 2) / R;
/** frame units per km at a latitude */
export const perKm = (lat: number) => PER_RAD / (6371 * Math.cos(lat * R));
export const frame = f;

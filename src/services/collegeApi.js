import { DEFAULT_COLLEGES } from "../data/colleges";

/**
 * Fetches the college dataset from the JSON endpoint with graceful fallback
 */
export async function fetchColleges() {
  try {
    const response = await fetch("/data/colleges.json");
    if (!response.ok) {
      throw new Error(`Failed to load dataset: ${response.statusText}`);
    }
    const data = await response.json();
    if (Array.isArray(data) && data.length > 0) {
      return data;
    }
    return DEFAULT_COLLEGES;
  } catch (err) {
    console.warn("Using default embedded college dataset as fallback:", err);
    return DEFAULT_COLLEGES;
  }
}

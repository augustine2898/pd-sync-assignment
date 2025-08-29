import inputData from "../mappings/inputData.json";
import mappings from "../mappings/mappings.json";

/**
 * Safely get nested values from an object using a dot-separated path
 * Example: getValue(inputData, "phoneNumber.home")
 */
export function getValue(obj: any, path: string): any {
  try {
    if (!obj || typeof obj !== "object") {
      console.warn(`Invalid object provided for path "${path}"`);
      return undefined;
    }

    const keys = path.split(".");
    let current = obj;

    for (const key of keys) {
      if (current && Object.prototype.hasOwnProperty.call(current, key)) {
        current = current[key];
      } else {
        console.warn(`Path "${path}" not found in input data`);
        return undefined;
      }
    }

    return current;
  } catch (err: any) {
    console.error(`Error accessing path "${path}":`, err.message);
    return undefined;
  }
}

export { inputData, mappings };

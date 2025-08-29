import type { PipedrivePerson } from "./types/pipedrive";
import { pipedriveApi } from "./api/pipedriveClient";
import { getValue, inputData, mappings } from "./utils/mapper";
import { type AxiosResponse } from "axios";

type ApiResponse<T> = { data: T };

const syncPdPerson = async (): Promise<PipedrivePerson> => {
  try {
    // 1. Build person payload from mappings.json
    const personData: Record<string, any> = {};
    mappings.forEach((map: any) => {
      const value = getValue(inputData, map.inputKey);

      if (value === undefined || value === null) {
        console.warn(`Missing value for mapping: ${map.inputKey}`);
        return;
      }

      if (map.pipedriveKey === "phone") {
        personData.phone = [{ label: "home", value, primary: true }];
      } else if (map.pipedriveKey === "email") {
        personData.email = [{ label: "work", value, primary: true }];
      } else {
        personData[map.pipedriveKey] = value;
      }
    });

    // 2. Get person name (used for searching in Pipedrive)
    const nameMap = mappings.find((m: any) => m.pipedriveKey === "name");
    if (!nameMap) throw new Error("No 'name' mapping found in mappings.json");

    const personName = getValue(inputData, nameMap.inputKey);
    if (!personName) throw new Error("Person name not found in inputData.json");

    // 3. Search for existing person
    const searchRes: AxiosResponse<any> = await pipedriveApi.get(
      "/persons/search",
      { params: { term: personName } }
    );
    const items = searchRes.data?.data?.items || [];

    // 4. Update if found, else create
    if (items.length > 0) {
      const id = items[0].item.id;
      const updateRes: AxiosResponse<ApiResponse<PipedrivePerson>> =
        await pipedriveApi.put(`/persons/${id}`, personData);

      console.log(`Updated existing person with id=${id}`);
      return updateRes.data.data;
    } else {
      const createRes: AxiosResponse<ApiResponse<PipedrivePerson>> =
        await pipedriveApi.post("/persons", personData);

      console.log("Created new person");
      return createRes.data.data;
    }
  } catch (error: any) {
    // Handle errors gracefully
    if (error.response) {
      const status = error.response.status;
      if (status === 401) console.error("Unauthorized: Invalid API key");
      else if (status === 404)
        console.error("Not Found: Check endpoint or ID");
      else if (status >= 500)
        console.error("Server Error: Try again later");
      else console.error("API Error:", error.response.data);
    } else if (error.request) {
      console.error("No response from Pipedrive");
    } else {
      console.error("Error:", error.message);
    }
    throw error;
  }
};


syncPdPerson()
  .then((person) => {
    console.log("Synced Pipedrive Person:", person);
  })
  .catch(() => {
    console.error("Sync failed");
  });

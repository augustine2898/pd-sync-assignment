import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.PIPEDRIVE_API_KEY;
const companyDomain = process.env.PIPEDRIVE_COMPANY_DOMAIN;

if (!apiKey) {
  throw new Error("Missing PIPEDRIVE_API_KEY in .env file");
}
if (!companyDomain) {
  throw new Error("Missing PIPEDRIVE_COMPANY_DOMAIN in .env file");
}

export const pipedriveApi = axios.create({
  baseURL: `https://${companyDomain}.pipedrive.com/v1`,
  params: { api_token: apiKey },
});

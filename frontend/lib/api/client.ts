import createClient from "openapi-fetch";
import type { paths } from "./schema.gen";

//server components use the docker service name; browser uses the published host port
const baseUrl =
  typeof window === "undefined"
    ? process.env.INTERNAL_API_URL ?? "http://localhost:5000"
    : process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export const api = createClient<paths>({ baseUrl });

// @ts-check
import { appRoot } from "@prisma/composer";
import hackathonService from "./service.mjs";

export default appRoot("jsm-hackathon", ({ provision }) => {
  provision(hackathonService);
});

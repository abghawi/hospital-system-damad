/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as auth from "../auth.js";
import type * as envVariables from "../envVariables.js";
import type * as http from "../http.js";
import type * as nanoBanana from "../nanoBanana.js";
import type * as nutrition from "../nutrition.js";
import type * as passwordReset from "../passwordReset.js";
import type * as passwordResetHelpers from "../passwordResetHelpers.js";
import type * as patients from "../patients.js";
import type * as reports from "../reports.js";
import type * as router from "../router.js";
import type * as smsMutations from "../smsMutations.js";
import type * as smsQueries from "../smsQueries.js";
import type * as userRoles from "../userRoles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  envVariables: typeof envVariables;
  http: typeof http;
  nanoBanana: typeof nanoBanana;
  nutrition: typeof nutrition;
  passwordReset: typeof passwordReset;
  passwordResetHelpers: typeof passwordResetHelpers;
  patients: typeof patients;
  reports: typeof reports;
  router: typeof router;
  smsMutations: typeof smsMutations;
  smsQueries: typeof smsQueries;
  userRoles: typeof userRoles;
}>;
declare const fullApiWithMounts: typeof fullApi;

export declare const api: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApiWithMounts,
  FunctionReference<any, "internal">
>;

export declare const components: {};

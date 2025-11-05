import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  {
    files: ["**/*.js"],
    ignores: ["node_modules/", "dist/"],

    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.es2021,
        ...globals.jest
      }
    },

    plugins: {},
    rules: {
      "no-unused-vars": "warn",
      "no-console": "off",
      "no-undef": "error"
    },

    extends: [
      js.configs.recommended
    ]
  }
]);
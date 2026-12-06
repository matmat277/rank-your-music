import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettierRecommended from "eslint-config-prettier";

export default tseslint.config(
  js.configs.recommended,
  prettierRecommended,
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: "module",
      globals: {
        window: "readonly",
        document: "readonly",
        console: "readonly",
        $: "readonly",
        jQuery: "readonly",
        bootstrap: "readonly",
        localStorage: "readonly",
        sessionStorage: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        Blob: "readonly",
        fetch: "readonly",
        FormData: "readonly",
      },
    },
    rules: {
      "no-unused-vars": "warn",
      "no-console": "warn",
      "eqeqeq": ["error", "always"],
      "curly": "error",
      "semi": ["error", "always"],
      "quotes": ["error", "double", { "avoidEscape": true }],
    },
    ignores: ["node_modules/", "package-lock.json"],
  }
);
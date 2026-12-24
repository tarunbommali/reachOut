import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["**/dist/**", "**/node_modules/**"] },
  ...ts.configs.recommended,
  {
    files: [
      "packages/db/src/repositories/**/*.ts",
      "tests/boundaries/invalid.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["pg", "kysely", "@reachout/db", "../index.js", "../pool.js"],
          patterns: ["@reachout/db/*", "**/repositories/*"],
        },
      ],
      "no-restricted-syntax": [
        "error",
        "TSAsExpression",
        "TSTypeAssertion",
        "ImportExpression",
        "CallExpression[callee.name='require']",
      ],
    },
  },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        { ignoreRestSiblings: true },
      ],
    },
  },
  {
    files: ["apps/**/*.ts", "apps/**/*.tsx", "packages/domain/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["pg", "kysely"],
          patterns: ["@reachout/db/*", "**/db/src/*"],
        },
      ],
    },
  },
);

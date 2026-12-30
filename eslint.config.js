import ts from "typescript-eslint";
export default ts.config(
  { ignores: ["**/dist/**", "**/node_modules/**"] },
  ...ts.configs.recommended,
  {
    files: ["backend/{application,domain}/src/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            "pg",
            "kysely",
            "fastify",
            "express",
            "node:http",
            "node:sqlite",
            "@reachout/api",
            "@reachout/worker",
            "@reachout/db",
            "@reachout/config",
            "@reachout/providers",
            "@reachout/rag",
          ],
          patterns: [
            "@fastify/*",
            "@aws-sdk/*",
            "fastify/*",
            "pg/*",
            "kysely/*",
            "@reachout/*/*",
            "**/db/src/*",
          ],
        },
      ],
    },
  },
  {
    files: [
      "backend/db/src/repositories/**/*.ts",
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
    files: [
      "backend/{api,worker}/**/*.ts",
      "backend/{api,worker}/**/*.tsx",
      "frontend/**/*.ts",
      "frontend/**/*.tsx",
    ],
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

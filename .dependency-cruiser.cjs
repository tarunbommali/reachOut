module.exports = {
  forbidden: [
    {
      name: "private-repository",
      severity: "error",
      from: { pathNot: "^backend/db/src/index\\.ts$" },
      to: { path: "^backend/db/src/repositories/" },
    },
    { name: "no-cycles", severity: "error", from: {}, to: { circular: true } },
    {
      name: "application-depends-on-domain-and-contracts",
      severity: "error",
      from: { path: "^backend/application/" },
      to: {
        path: "^(backend/(?!application/|domain/)|frontend/|shared/(?!contracts/))",
      },
    },
    {
      name: "application-public-entry",
      severity: "error",
      from: { pathNot: "^backend/application/" },
      to: { path: "^backend/application/src/(?!index\\.ts$)" },
    },
    {
      name: "backend-does-not-import-ui",
      severity: "error",
      from: { path: "^backend/" },
      to: { path: "^frontend/" },
    },
    {
      name: "api-does-not-depend-on-worker",
      severity: "error",
      from: { path: "^backend/api/" },
      to: { path: "^backend/worker/" },
    },
    {
      name: "domain-is-independent",
      severity: "error",
      from: { path: "^backend/domain/" },
      to: { path: "^(backend/(?!domain/)|frontend/)" },
    },
    {
      name: "contracts-are-independent",
      severity: "error",
      from: { path: "^shared/contracts/" },
      to: { path: "^(backend|frontend)/" },
    },
    {
      name: "browser-only-uses-contracts",
      severity: "error",
      from: { path: "^frontend/" },
      to: { path: "^(backend/|shared/(?!contracts/))" },
    },
    {
      name: "worker-does-not-depend-on-api",
      severity: "error",
      from: { path: "^backend/worker/" },
      to: { path: "^backend/api/" },
    },
  ],
  options: {
    exclude: { path: "(^|/)(dist|node_modules)/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.boundaries.json" },
  },
};

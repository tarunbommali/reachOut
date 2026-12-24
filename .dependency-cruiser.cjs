module.exports = {
  forbidden: [
    {
      name: "private-repository",
      severity: "error",
      from: { pathNot: "^packages/db/src/index\\.ts$" },
      to: { path: "^packages/db/src/repositories/" },
    },
    { name: "no-cycles", severity: "error", from: {}, to: { circular: true } },
    {
      name: "domain-is-independent",
      severity: "error",
      from: { path: "^packages/domain/" },
      to: { path: "^(apps/|packages/(db|providers|fixtures|config)/)" },
    },
    {
      name: "browser-only-uses-contracts",
      severity: "error",
      from: { path: "^apps/web/" },
      to: { path: "^(apps/(api|worker)/|packages/(?!contracts/))" },
    },
    {
      name: "worker-does-not-depend-on-api",
      severity: "error",
      from: { path: "^apps/worker/" },
      to: { path: "^apps/api/" },
    },
  ],
  options: {
    exclude: { path: "(^|/)(dist|node_modules)/" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.boundaries.json" },
  },
};

import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

/**
 * Regras de tipos: proibido `any` (explícito ou a entrar por valores não tipados),
 * duplos casts `as unknown as` e silenciar o compilador com @ts-ignore / @ts-nocheck.
 */
const typeSafety = {
  files: ["src/**/*.{ts,tsx}", "netlify/**/*.{ts,mts}"],
  languageOptions: {
    parserOptions: { projectService: true, tsconfigRootDir: __dirname },
  },
  rules: {
    "@typescript-eslint/no-explicit-any": ["error", { fixToUnknown: false, ignoreRestArgs: false }],
    "@typescript-eslint/no-unsafe-assignment": "error",
    "@typescript-eslint/no-unsafe-member-access": "error",
    "@typescript-eslint/no-unsafe-call": "error",
    "@typescript-eslint/no-unsafe-return": "error",
    "@typescript-eslint/no-unsafe-argument": "error",
    "@typescript-eslint/ban-ts-comment": ["error", { "ts-ignore": true, "ts-nocheck": true, "ts-expect-error": "allow-with-description" }],
    "no-restricted-syntax": [
      "error",
      {
        selector: "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSUnknownKeyword']",
        message: "Não uses `as unknown as`: tipa a origem dos dados ou valida-os (ver src/lib/json.ts e src/lib/supabase/rows.ts).",
      },
      {
        selector: "TSAsExpression[expression.type='TSAsExpression'][expression.typeAnnotation.type='TSAnyKeyword']",
        message: "Não uses `as any as`.",
      },
    ],
  },
};

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  typeSafety,
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
      "services/**",
      "scripts/**",
      "src/lib/supabase/database.types.ts",
    ],
  },
];

export default eslintConfig;

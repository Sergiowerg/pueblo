// sql.js espera estas dos cosas cuando corre fuera del navegador
import { createRequire } from "node:module"; globalThis.require ??= createRequire(import.meta.url); globalThis.__dirname ??= "";

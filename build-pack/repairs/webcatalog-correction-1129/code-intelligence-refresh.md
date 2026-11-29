# Local graph refresh

The supervising agent ran `node scripts/code-intelligence/update-local.ts` with Node 24.22.3 on 29 November 2026. The command exited 0 and reported `loaded` / `indexed`, with 28,686 nodes and 49,147 edges. This resolves the earlier local admission failures.

The published baseline source remains `8c3f9fa2939c441e16db6b54fbe9ba45c43b42f1`, reported as not current. The local refresh preserves the shared artifact bytes. No graph export is included in this correction.

The index reported three partially parsed files: `db/article-research-import-bindings-v001.sql`, `scripts/DocumentGraph.psm1`, and `src/app/globals.css` (lines 876 and 879). Direct source inspection and browser verification remain necessary; graph absence is not proof of no dependency.

The local diagnostic log is `C:/Users/micha/.cache/codebase-memory-mcp/logs/VettedSaaSBlueprint-1795951706.log`.

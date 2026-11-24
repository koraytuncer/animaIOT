// Kurallar paylaşımlı pakettedir (packages/config) — web ve admin aynı seti kullanır.
import { createReactConfig } from '../../packages/config/eslint/react.mjs';

export default createReactConfig({ tsconfigRootDir: import.meta.dirname });

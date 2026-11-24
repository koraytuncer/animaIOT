import { createReactConfig } from '../config/eslint/react.mjs';

export default createReactConfig({ tsconfigRootDir: import.meta.dirname, fastRefresh: false });

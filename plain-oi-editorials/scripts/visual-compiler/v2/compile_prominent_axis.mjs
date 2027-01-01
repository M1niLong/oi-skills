/** Compatibility shim.
 *
 * v2.3.3 briefly inferred a full-width layout from the presence of an
 * ordered_axis.  That was an overfit composition policy and is intentionally
 * removed.  Composition is now explicit scene intent handled by compile_v2.
 */
export {compile,validateSpec} from './compile_v2.mjs';
export const PROMINENT_AXIS_LAYOUT_VERSION='deprecated-2.3.4';
export const VISUAL_COMPILER_VERSION='2.3.5';

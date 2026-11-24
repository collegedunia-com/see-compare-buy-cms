/** Relative paths are stored in MySQL and joined to the CDN origin by clients. */
export const RELATIVE_CDN_PATH_PATTERN =
  /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./%()+-]+$/;

/** Author avatars predate CDN uploads, so existing absolute HTTP(S) URLs remain valid. */
export const CDN_PATH_OR_HTTP_URL_PATTERN =
  /^(?:https?:\/\/[^\s]+|(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[a-zA-Z0-9_./%()+-]+)$/;

/** Blog covers include legacy `/assets/...` values; new relative paths stay canonical. */
export const BLOG_ASSET_PATH_OR_HTTP_URL_PATTERN =
  /^(?:https?:\/\/[^\s]+|(?!\/\/)(?!.*(?:^|\/)\.\.(?:\/|$))\/?[a-zA-Z0-9_./%()+-]+)$/;

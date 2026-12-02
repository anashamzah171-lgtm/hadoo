/** Static export for GitHub Pages. NEXT_PUBLIC_BASE_PATH is set by the workflow to "/<repo-name>". */
export default {
  output: 'export',
  trailingSlash: true,
  images: {unoptimized: true},
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || '',
  experimental: {inlineCss: true}, // removes the render-blocking stylesheet request (mobile LCP)
};

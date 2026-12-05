// Builds MEW CAFÉ as plain static files in `out/` for hosts without Node.js,
// such as GoDaddy shared hosting (cPanel). Upload the *contents* of `out/` to
// your subdomain's folder.
//
//   npm run build:static
//
// The /api/contact route needs a server, so it is set aside during the build and
// put back afterwards. On static hosting the contact form hands messages to
// WhatsApp or email instead (see ContactForm.tsx).
import { execSync } from "node:child_process";
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

const api = "src/app/api";
const parked = ".api-parked";

const envHasUrl = [".env.production", ".env.production.local", ".env.local", ".env"].some(
  (f) => existsSync(f) && /^NEXT_PUBLIC_SITE_URL=https?:\/\/(?!www\.example\.com)/m.test(readFileSync(f, "utf8")),
);
if (!process.env.NEXT_PUBLIC_SITE_URL && !envHasUrl) {
  console.warn(
    "\n[build:static] NEXT_PUBLIC_SITE_URL is not set. Put your subdomain in .env.production, e.g.\n" +
      "  NEXT_PUBLIC_SITE_URL=https://cafe.yourdomain.com\n" +
      "Links in the sitemap and social previews will use a placeholder until you do.\n",
  );
}

if (existsSync(parked)) renameSync(parked, api); // recover from an interrupted earlier run
let moved = false;
try {
  if (existsSync(api)) {
    renameSync(api, parked);
    moved = true;
  }
  rmSync("out", { recursive: true, force: true });
  execSync("node scripts/scan-images.mjs", { stdio: "inherit" });
  execSync("npx next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1" } });
} finally {
  if (moved) renameSync(parked, api);
}

// Apache settings for cPanel hosting: clean URLs, the custom 404 page,
// compression, and long caching for the fingerprinted build files.
writeFileSync(
  "out/.htaccess",
  `Options -Indexes
DirectoryIndex index.html
ErrorDocument 404 /404.html

<IfModule mod_rewrite.c>
  RewriteEngine On
  # send http to https
  RewriteCond %{HTTPS} !=on
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json image/svg+xml
</IfModule>

<IfModule mod_mime.c>
  AddType application/javascript .js .mjs
  AddType font/woff2 .woff2
  AddType image/avif .avif
  AddType image/webp .webp
</IfModule>

<IfModule mod_headers.c>
  # photos & models: a week (you may replace them); fingerprinted /_next files: see _next/.htaccess
  <FilesMatch "\\.(jpg|jpeg|png|webp|avif|svg|hdr|glb|gltf|bin|woff2)$">
    Header set Cache-Control "public, max-age=604800"
  </FilesMatch>
  <FilesMatch "\\.html$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>
`,
);

// build files have content hashes in their names, so they can be cached for a year
writeFileSync(
  "out/_next/.htaccess",
  `<IfModule mod_headers.c>
  Header set Cache-Control "public, max-age=31536000, immutable"
</IfModule>
`,
);

console.log("\n[build:static] Done. Upload everything inside the `out` folder (including .htaccess) to your subdomain's folder.\n");

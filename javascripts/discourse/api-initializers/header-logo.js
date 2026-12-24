import { apiInitializer } from "discourse/lib/api";

const LOGO_URL =
  "https://niw4eakwoebn6bvd.public.blob.vercel-storage.com/logos/surety-support-logo-light-background-2026.svg";

// Use the Surety Support logo in the header instead of the one uploaded in
// Discourse. The small logo shown while scrolling a topic stays as uploaded.
export default apiInitializer((api) => {
  api.registerValueTransformer("home-logo-image-url", ({ value, context }) =>
    ["logo", "mobile_logo"].includes(context.name) ? LOGO_URL : value
  );
});

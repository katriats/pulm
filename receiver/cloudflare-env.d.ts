declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    RSVP_SIGNING_KEY?: string;
    BUCKET?: R2Bucket;
  }
}

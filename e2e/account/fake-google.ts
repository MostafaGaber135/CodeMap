import { createServer, type Server } from "node:http";

// Stands in for Google. Supabase has Google's addresses built in, so the browser asks for another
// provider that speaks the same protocol (Keycloak in supabase/config.toml), and this answers it.
// Everything else is real: the site, Supabase's part of the sign-in, the session and the database.

export const FAKE_GOOGLE_PORT = 54399;

export class FakeGoogle {
  /** Who presses "Allow" next, or null for someone who presses "Cancel". */
  next: string | null = null;
  private server: Server = createServer((request, response) => {
    const url = new URL(request.url!, "http://fake");
    const json = (body: object) => response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(body));
    if (url.pathname.endsWith("/auth")) {
      const back = new URL(url.searchParams.get("redirect_uri")!);
      back.searchParams.set("state", url.searchParams.get("state")!);
      if (this.next) back.searchParams.set("code", this.next);
      else back.searchParams.set("error", "access_denied");
      response.writeHead(302, { location: back.href }).end();
    } else if (url.pathname.endsWith("/token")) {
      let body = "";
      request.on("data", (part) => (body += part));
      request.on("end", () => json({ access_token: new URLSearchParams(body).get("code"), token_type: "bearer", expires_in: 3600 }));
    } else {
      const email = request.headers.authorization!.replace("Bearer ", "");
      json({ sub: email, email, email_verified: true, name: "Test Learner" });
    }
  });

  start = () => new Promise<void>((resolve) => this.server.listen(FAKE_GOOGLE_PORT, resolve));
  stop = () => new Promise((resolve) => this.server.close(resolve));
}

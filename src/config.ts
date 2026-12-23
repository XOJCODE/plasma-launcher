/**
 * Public download home for Plasma Launcher.
 * Installer is published on GitHub Releases (newest release first).
 */
export const SITE = {
  name: "Plasma Launcher",
  repoUrl: "https://github.com/XOJCODE/plasma-launcher",
  downloadUrl: "https://github.com/XOJCODE/plasma-launcher/releases/latest",
  buildStatus: "Latest release: v1.2.0 - Windows 10/11 installer",
  releaseNotes: [
    "Fits any window shape, from small windows to ultrawide.",
    "Sharper room, faster start, smoother store and bookshelf.",
    "Updates install from inside the app through the Fuse Box.",
    "Real recorded sound effects, trailers with sound and larger pictures.",
    "Full controller support with prompts that match the connected pad.",
  ],
  requirements: ["Windows 10 or 11 (64-bit)", "Free - no account - no telemetry", "Rust + Tauri desktop app - local library"],
};

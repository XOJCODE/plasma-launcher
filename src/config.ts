/**
 * Single place to update once the installer is verified and uploaded.
 * Leave downloadUrl empty while the build is in progress (the download button shows "coming soon").
 * Example when the GitHub release asset exists:
 *   downloadUrl: "https://github.com/XOJCODE/plasma-launcher/releases/latest/download/PlasmaLauncher-Setup.exe"
 */
export const SITE = {
  name: "Plasma Launcher",
  repoUrl: "https://github.com/XOJCODE/plasma-launcher",
  downloadUrl: "",
  buildStatus: "Installer in final build — download opens here when ready",
  requirements: ["Windows 10 or 11 (64-bit)", "Desktop app · Rust + Tauri", "No account · no telemetry"],
};

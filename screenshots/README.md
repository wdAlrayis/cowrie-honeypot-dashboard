# Honeypot project evidence

All seven images are original screenshots supplied during the controlled lab project. They have been renamed for clarity without modifying their pixels.

| Screenshot | Evidence |
|---|---|
| 01-network-isolation.png | Ubuntu static IP, isolated subnet route and unreachable internet |
| 02-cowrie-deployment.png | Cowrie successfully started and listening on TCP port 2222 |
| 03-kali-connectivity.webp | Kali successfully reaches Ubuntu with zero packet loss |
| 04-ssh-session.webp | Simulated SSH session and shell commands |
| 05-captured-command-events.png | Cowrie records the command-input events |
| 06-event-count-analysis.png | Counted event categories from the real lab log (22 events) |
| 07-dashboard-validation.webp | Successful import of a **synthetic** four-event validation fixture |

The restore-summary dashboard screenshot (22 events) was not supplied; capture it after clicking "Restore lab summary" and save it as `08-dashboard-lab-summary.png` if desired.

These results demonstrate controlled testing only, not attacks from the public internet. Screenshots exposing authentication passwords were excluded. Review the remaining images for usernames, private lab addresses and other identifying data before publishing.

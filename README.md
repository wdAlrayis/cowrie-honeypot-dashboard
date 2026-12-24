# SSH Honeypot and Security Event Analysis Lab

A defensive cybersecurity home-lab project using Cowrie, Ubuntu Server, Kali Linux and Oracle VirtualBox to capture, inspect and visualise SSH security events in a controlled, isolated environment.

## Project overview

The objective was to deploy a functional SSH honeypot and establish an end-to-end workflow from controlled network activity to security event collection, structured log analysis and dashboard visualisation. The project demonstrates Linux administration, TCP/IP networking, network isolation, least-privilege configuration, defensive monitoring and data analysis.

All test connections originated from an authorised virtual machine on a private internal network. This is a laboratory demonstration, not a production honeypot or a collection of public-internet attacks.

## Architecture

```mermaid
flowchart LR
    K["Kali Linux<br/>192.168.100.20/24"] -->|"Controlled SSH / TCP 2222"| H["Ubuntu Server<br/>192.168.100.10/24"]
    subgraph LAB["VirtualBox internal network: honeypot-lab"]
        K
        H
        H --> C["Cowrie 3.1.13<br/>Dedicated non-root account"]
        C --> J["JSON event logs"]
    end
    J -. "Manual summary / reviewed log-file import" .-> A["Offline browser dashboard"]
```

There is no live network connection between the dashboard and the honeypot. The initial dashboard dataset is a verified summary transcribed from the lab logs; the dashboard also supports importing Cowrie JSON or newline-delimited JSON locally.

## Technology stack

| Component | Technology and configuration |
|---|---|
| Hypervisor | Oracle VirtualBox |
| Honeypot operating system | Ubuntu Server 26.04.1 LTS |
| Honeypot | Cowrie 3.1.13, SSH shell emulation |
| Testing machine | Kali Linux (existing isolated 2020 32-bit lab VM) |
| Network | VirtualBox Internal Network, `honeypot-lab`, 192.168.100.0/24 |
| Sensor IP | 192.168.100.10/24, TCP 2222 |
| Test client IP | 192.168.100.20/24 |
| Analysis | Linux command-line utilities and Python JSON parsing |
| Dashboard | HTML, CSS and JavaScript; local browser file import |

## Implementation and security controls

1. Created a dedicated Ubuntu Server VM and installed the required Python dependencies.
2. Created an unprivileged service account named `cowrie` and a Python virtual environment for the honeypot.
3. Installed and initialised Cowrie, generating the configuration and log directories.
4. Replaced temporary NAT access with a VirtualBox internal network; configured static IPv4 addresses without a default gateway.
5. Verified the isolation by observing no default IPv4 route and an unreachable public IPv4 destination.
6. Started Cowrie and confirmed the simulated SSH service was listening on TCP port 2222.
7. Configured a dedicated persistent NetworkManager profile on Kali and verified communication with Ubuntu.
8. Performed controlled SSH login and harmless command-input tests; filtered and counted the resulting JSON records.
9. Implemented an AI-assisted offline dashboard and validated its metrics with a separate synthetic import fixture.

## Recorded results

The initial controlled test produced the following observed results:

| Metric | Recorded result |
|---|---:|
| Total Cowrie event records | 22 |
| Distinct event categories | 10 |
| SSH connection events | 2 |
| Successful simulated login events | 2 |
| Failed simulated login events | 0 |
| Session-close events | 2 |
| Command-input events | 4 |
| Recorded source IP | 192.168.100.20 |
| Kali-to-Ubuntu ICMP packet loss | 0% (4/4 replies) |

Captured shell inputs were `whoami`, `pwd`, `ls` and `exit`.

These results verify collection of authentication, connection, client and shell-input events. They are event counts, not counts of unique attackers or confirmed real-world intrusions. The absence of failed logins in the initial sample does not establish how often authentication attempts would fail.

### Dashboard validation

An independent synthetic four-event fixture was imported through the browser and produced the expected values:

| Metric | Expected | Observed |
|---|---:|---:|
| Total events | 4 | 4 |
| SSH connections | 1 | 1 |
| Successful logins | 1 | 1 |
| Failed logins | 1 | 1 |
| Commands captured | 1 | 1 |

The synthetic fixture validates the dashboard's parsing and counting behaviour, not a failed login observed in Cowrie's initial live lab logs.

![Dashboard validation using a synthetic four-event test file](screenshots/07-dashboard-validation.webp)

## Evidence and troubleshooting

| Evidence | Description |
|---|---|
| [Network isolation](screenshots/01-network-isolation.png) | Ubuntu static IP and local subnet route, with external connectivity unavailable. |
| [Cowrie deployment](screenshots/02-cowrie-deployment.png) | Honeypot running and listening on TCP port 2222. |
| [Kali connectivity](screenshots/03-kali-connectivity.webp) | Four successful ICMP replies after configuring NetworkManager. |
| [Simulated SSH session](screenshots/04-ssh-session.webp) | Controlled connection and harmless commands in Cowrie's emulated shell. |
| [Captured command events](screenshots/05-captured-command-events.png) | Cowrie JSON command-input event capture. |
| [Event-count analysis](screenshots/06-event-count-analysis.png) | Recorded event categories and counts. |
| [Dashboard validation](screenshots/07-dashboard-validation.webp) | A separate synthetic log import with correct dashboard totals. |

A notable troubleshooting issue was that Kali's manually assigned IPv4 address disappeared: NetworkManager was not using an active persistent connection profile. Creating and activating a dedicated static-IP profile resolved the routing issue without reintroducing NAT or a default gateway.

## Run the offline dashboard

1. Clone or download this repository.
2. Open `index.html` in a modern web browser.
3. The initial verified lab summary is shown automatically.
4. Select **Import log file** to analyse an authorised Cowrie JSON or JSONL file (or the synthetic `test-log.json` fixture).
5. Choose **Restore lab summary** to return to the initial results.

No external dependencies, API keys, backend server or internet connection are required. The browser parser reports skipped invalid or unrelated records, and authentication password fields are not displayed. Imported command inputs are rendered as text, never executed.

### Repository structure

```text
cowrie-ssh-honeypot/
├── index.html
├── style.css
├── script.js
├── test-log.json
├── README.md
└── screenshots/
    ├── 01-network-isolation.png
    ├── 02-cowrie-deployment.png
    ├── 03-kali-connectivity.webp
    ├── 04-ssh-session.webp
    ├── 05-captured-command-events.png
    ├── 06-event-count-analysis.png
    ├── 07-dashboard-validation.webp
    └── README.md
```

## Security scope and limitations

- Testing is restricted to explicitly authorised lab machines. The honeypot is not intentionally exposed to the public internet.
- Raw authentication logs, credentials and private keys are excluded from the portfolio. Commands can themselves carry sensitive values and must be reviewed before sharing.
- The existing legacy Kali VM is used only as an isolated test client; it is not a recommendation for an internet-connected workstation.
- The dashboard provides offline, file-based event analysis. It is not a real-time SIEM, automated alerting platform or threat-intelligence attribution system.
- The initial dataset is small and deliberately controlled; it does not justify claims about the prevalence or origin of actual malicious traffic.

## Possible future improvements

- Add an isolated, automated log-ingestion pipeline with structured storage and retention policies.
- Add timestamp-based filtering and session-level correlation.
- Implement defensive detection rules and validate them with labelled controlled test scenarios.
- Extend the dashboard with authentication trends and session-duration visualisations.
- Add a larger controlled test dataset and document repeatable validation cases.

## References

- [Cowrie installation documentation](https://docs.cowrie.org/en/stable/INSTALL.html)
- [Cowrie project](https://github.com/cowrie/cowrie)

This project is an educational, defensive cybersecurity lab. Cowrie is a third-party open-source project; the repository documents the lab deployment, analysis and custom dashboard rather than claiming ownership of Cowrie itself.

# BLUE TEAM — daftar sumber

Catatan kerja di luar indeks dokumentasi publik. Dibuat dari tautan yang benar-benar ada di `blue-team/`.

- Jumlah tautan unik: **105**. Diakses 2026-12-24: 104 membalas HTTP 200, 1 tidak.
- Kolom HTTP hanya membuktikan halaman dapat dibuka, bukan bahwa setiap klaim sudah ditinjau ahli.
- Versi yang dijadikan acuan dan tanggal verifikasi tercatat di frontmatter `versions` dan `verified` tiap artikel.
- Judul diambil otomatis dari elemen `<title>` halaman.

## Sumber yang tidak dapat diperiksa otomatis

- https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/9.4/configure-splunk-licenses/about-splunk-free membalas 403 kepada pemeriksa otomatis. Buka di browser untuk memastikan isinya.

## Kasus publik bersumber

- Cloudflare, log hilang, November 2024: laporan dari Cloudflare.
- GitLab, basis data, Januari 2017: postmortem dari GitLab.
- Cloudflare, kredensial, November 2023: laporan dari Cloudflare.

Seluruh data lain (Kampus Arunika) adalah simulasi sintetis dan tidak memiliki sumber luar.

## Amazon Web Services

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Shared Responsibility Model - Amazon Web Services (AWS) | https://aws.amazon.com/compliance/shared-responsibility-model/ | 200 | f1-cloud-dan-iam, labs/SP-4/solution |
| Security best practices in IAM - AWS Identity and Access Management | https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html | 200 | f1-cloud-dan-iam |
| CloudTrail record contents for management, data, and network activity events - AWS CloudTrail | https://docs.aws.amazon.com/awscloudtrail/latest/userguide/cloudtrail-event-reference-record-contents.html | 200 | f1-cloud-dan-iam, labs/BT-F1/solution |

## Autopsy / Sleuth Kit Labs

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Autopsy - Download | https://www.autopsy.com/download/ | 200 | autopsy-dan-manifest-bukti |

## BPK RI

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi - JDIH BPK | https://peraturan.bpk.go.id/Details/229798/uu-no-27-tahun-2022 | 200 | c1-pengumpulan-dan-mutu-log, e1-respons-insiden |

## CISA

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Known Exploited Vulnerabilities Catalog / CISA | https://www.cisa.gov/known-exploited-vulnerabilities-catalog | 200 | e4-hardening-dan-patch |

## Cloudflare

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Cloudflare incident on November 14, 2024, resulting in lost logs / Cloudflare Blog | https://blog.cloudflare.com/cloudflare-incident-on-november-14-2024-resulting-in-lost-logs/ | 200 | cloudflare-2024-log-hilang |
| Thanksgiving 2023 security incident / Cloudflare Blog | https://blog.cloudflare.com/thanksgiving-2023-security-incident/ | 200 | cloudflare-2023-kredensial |

## FIRST

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Common Vulnerability Scoring System | https://www.first.org/cvss/v4-0/ | 200 | e4-hardening-dan-patch, labs/BT-E4/solution |
| Exploit Prediction Scoring System (EPSS) | https://www.first.org/epss/ | 200 | e4-hardening-dan-patch |
| CSIRT Services Framework Version 2.1 | https://www.first.org/standards/frameworks/csirts/csirt_services_framework_v2.1 | 200 | a1-peran-aset-dan-risiko, c3-antrean-prioritas-dan-serah-terima, e1-respons-insiden, f4-arsitektur-dan-tata-kelola-soc |
| Traffic Light Protocol (TLP) | https://www.first.org/tlp/ | 200 | c3-antrean-prioritas-dan-serah-terima, d3-threat-hunting-dan-intelijen |

## Git

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Git - Reference | https://git-scm.com/docs | 200 | git-markdown-dan-tiket |
| Git - gitattributes Documentation | https://git-scm.com/docs/gitattributes | 200 | git-markdown-dan-tiket |
| Git - gitignore Documentation | https://git-scm.com/docs/gitignore | 200 | git-markdown-dan-tiket |
| Redirecting… | https://git-scm.com/downloads | 200 | git-markdown-dan-tiket |

## GitLab

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Postmortem of database outage of January 31 | https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/ | 200 | e3-pemulihan-dan-backup, gitlab-2017-basis-data |

## Google

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Classification: Accuracy, recall, precision, and related metrics / Machine Learning / Google… | https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall | 200 | d2-kualitas-deteksi |

## Google (Android)

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Log Info Disclosure / Security / Android Developers | https://developer.android.com/privacy-and-security/risks/log-info-disclosure | 200 | b4-observabilitas-web-api-android, labs/BT-B4/solution |
| Logcat command-line tool / Android Studio / Android Developers | https://developer.android.com/tools/logcat | 200 | b4-observabilitas-web-api-android |

## Kubernetes

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Secrets / Kubernetes | https://kubernetes.io/docs/concepts/configuration/secret/ | 200 | f2-container-cicd-dan-sbom, labs/BT-F2/solution |
| Pod Security Standards / Kubernetes | https://kubernetes.io/docs/concepts/security/pod-security-standards/ | 200 | f2-container-cicd-dan-sbom |
| Auditing / Kubernetes | https://kubernetes.io/docs/tasks/debug/debug-cluster/audit/ | 200 | f2-container-cicd-dan-sbom |

## MITRE

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| MITRE ATT&CK® | https://attack.mitre.org/ | 200 | d1-rekayasa-deteksi, d3-threat-hunting-dan-intelijen |

## Microsoft

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Azure Data Explorer | https://dataexplorer.azure.com/freecluster | 200 | sentinel-kql-dan-splunk-spl |
| Start for Free with Azure Data Explorer - Azure Data Explorer / Microsoft Learn | https://learn.microsoft.com/en-us/azure/data-explorer/start-for-free | 200 | sentinel-kql-dan-splunk-spl |
| Plan costs and understand pricing and billing - Microsoft Sentinel / Microsoft Learn | https://learn.microsoft.com/en-us/azure/sentinel/billing | 200 | sentinel-kql-dan-splunk-spl |
| What is Microsoft Sentinel SIEM? / Microsoft Learn | https://learn.microsoft.com/en-us/azure/sentinel/overview | 200 | c2-siem-baseline-dan-dashboard |
| SQL to Kusto query translation - Kusto / Microsoft Learn | https://learn.microsoft.com/en-us/kusto/query/sql-cheat-sheet | 200 | sentinel-kql-dan-splunk-spl |
| summarize operator - Kusto / Microsoft Learn | https://learn.microsoft.com/en-us/kusto/query/summarize-operator | 200 | sentinel-kql-dan-splunk-spl |
| Get-WinEvent (Microsoft.PowerShell.Diagnostics) - PowerShell / Microsoft Learn | https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent | 200 | b1-windows-event-dan-sysmon, event-viewer-dan-get-winevent |
| Get-LocalUser (Microsoft.PowerShell.LocalAccounts) - PowerShell / Microsoft Learn | https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.localaccounts/get-localuser | 200 | a3-windows-dan-linux |
| Get-FileHash (Microsoft.PowerShell.Utility) - PowerShell / Microsoft Learn | https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash | 200 | d4-sensor-endpoint-dan-integritas, e2-forensik-dan-integritas-bukti, autopsy-dan-manifest-bukti |
| 4624(S) An account was successfully logged on. - Windows 10 / Microsoft Learn | https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4624 | 200 | b1-windows-event-dan-sysmon |
| 4688(S) A new process has been created. - Windows 10 / Microsoft Learn | https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-10/security/threat-protection/auditing/event-4688 | 200 | b1-windows-event-dan-sysmon, labs/BT-B1/walkthrough |
| Process Explorer - Sysinternals / Microsoft Learn | https://learn.microsoft.com/en-us/sysinternals/downloads/process-explorer | 200 | sysmon-dan-process-explorer |
| Sysmon - Sysinternals / Microsoft Learn | https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon | 200 | b1-windows-event-dan-sysmon, sysmon-dan-process-explorer |
| Sysinternals Licensing FAQ - Sysinternals / Microsoft Learn | https://learn.microsoft.com/en-us/sysinternals/license-faq | 200 | sysmon-dan-process-explorer |
| wevtutil / Microsoft Learn | https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/wevtutil | 200 | event-viewer-dan-get-winevent |
| 4688(S) A new process has been created. - Windows 10 / Microsoft Learn | https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688 | 200 | event-viewer-dan-get-winevent |
| Use systemd to manage Linux services with WSL / Microsoft Learn | https://learn.microsoft.com/en-us/windows/wsl/systemd | 200 | a3-windows-dan-linux |

## NIST

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| event - Glossary / CSRC | https://csrc.nist.gov/glossary/term/event | 200 | a4-event-log-alert-incident |
| SP 800-150, Guide to Cyber Threat Information Sharing / CSRC | https://csrc.nist.gov/pubs/sp/800/150/final | 200 | d3-threat-hunting-dan-intelijen |
| SP 800-190, Application Container Security Guide / CSRC | https://csrc.nist.gov/pubs/sp/800/190/final | 200 | f2-container-cicd-dan-sbom |
| SP 800-34 Rev. 1, Contingency Planning Guide for Federal Information Systems / CSRC | https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final | 200 | e3-pemulihan-dan-backup |
| SP 800-40 Rev. 4, Guide to Enterprise Patch Management Planning: Preventive Maintenance for … | https://csrc.nist.gov/pubs/sp/800/40/r4/final | 200 | e4-hardening-dan-patch |
| SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Ris… | https://csrc.nist.gov/pubs/sp/800/61/r3/final | 200 | a1-peran-aset-dan-risiko, a4-event-log-alert-incident, c3-antrean-prioritas-dan-serah-terima, e1-respons-insiden |
| SP 800-86, Guide to Integrating Forensic Techniques into Incident Response / CSRC | https://csrc.nist.gov/pubs/sp/800/86/final | 200 | e2-forensik-dan-integritas-bukti |
| SP 800-92, Guide to Computer Security Log Management / CSRC | https://csrc.nist.gov/pubs/sp/800/92/final | 200 | b2-linux-journal-dan-syslog, c1-pengumpulan-dan-mutu-log, c2-siem-baseline-dan-dashboard |
| NIST Special Publication 800-63B | https://pages.nist.gov/800-63-4/sp800-63b.html | 200 | c4-email-identitas-dan-akses |
| Cybersecurity Framework / NIST | https://www.nist.gov/cyberframework | 200 | a1-peran-aset-dan-risiko, f4-arsitektur-dan-tata-kelola-soc |
| NICE Framework Resource Center / NIST | https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center | 200 | a1-peran-aset-dan-risiko, f4-arsitektur-dan-tata-kelola-soc, 09-pendalaman/INDEX |

## OISF (Suricata)

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Suricata User Guide — Suricata 8.0.8 documentation | https://docs.suricata.io/ | 200 | d4-sensor-endpoint-dan-integritas |

## OWASP

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Logging - OWASP Cheat Sheet Series | https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html | 200 | a2-perjalanan-permintaan, a4-event-log-alert-incident, b4-observabilitas-web-api-android, f3-otomasi-soc, labs/BT-B4/solution |
| Logging Vocabulary - OWASP Cheat Sheet Series | https://cheatsheetseries.owasp.org/cheatsheets/Logging_Vocabulary_Cheat_Sheet.html | 200 | c1-pengumpulan-dan-mutu-log |

## OWASP CycloneDX

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| CycloneDX Bill of Materials Standard / CycloneDX | https://cyclonedx.org/ | 200 | f2-container-cicd-dan-sbom |

## OpenSSF (SLSA)

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| SLSA • Supply-chain Levels for Software Artifacts | https://slsa.dev/ | 200 | f2-container-cicd-dan-sbom |

## PyPI

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Client Challenge | https://pypi.org/project/sigma-cli/ | 200 | sigma-dan-sqlite |

## Python Software Foundation

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| csv — CSV file reading and writing — Python 3.15.3 documentation | https://docs.python.org/3/library/csv.html | 200 | f3-otomasi-soc, sqlite-dan-python |
| datetime — Basic date and time types — Python 3.15.3 documentation | https://docs.python.org/3/library/datetime.html | 200 | c1-pengumpulan-dan-mutu-log, sqlite-dan-python |
| json — JSON encoder and decoder — Python 3.15.3 documentation | https://docs.python.org/3/library/json.html | 200 | f3-otomasi-soc |
| shutil — High-level file operations — Python 3.15.3 documentation | https://docs.python.org/3/library/shutil.html | 200 | e3-pemulihan-dan-backup |
| statistics — Mathematical statistics functions — Python 3.15.3 documentation | https://docs.python.org/3/library/statistics.html | 200 | d2-kualitas-deteksi |
| Download Python / Python.org | https://www.python.org/downloads/ | 200 | sqlite-dan-python |

## RFC Editor (IETF)

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| RFC 9849: TLS Encrypted Client Hello / RFC Editor | https://www.rfc-editor.org/info/rfc9849 | 200 | a2-perjalanan-permintaan, labs/BT-A2/solution |
| RFC 9989: Domain-Based Message Authentication, Reporting, and Conformance (DMARC) / RFC Editor | https://www.rfc-editor.org/info/rfc9989 | 200 | c4-email-identitas-dan-akses |
| RFC 3227: Guidelines for Evidence Collection and Archiving / RFC Editor | https://www.rfc-editor.org/rfc/rfc3227 | 200 | a3-windows-dan-linux, e2-forensik-dan-integritas-bukti, labs/BT-E2/solution, labs/SP-3/solution |
| RFC 3339: Date and Time on the Internet: Timestamps / RFC Editor | https://www.rfc-editor.org/rfc/rfc3339 | 200 | a4-event-log-alert-incident, c1-pengumpulan-dan-mutu-log |
| RFC 5424: The Syslog Protocol / RFC Editor | https://www.rfc-editor.org/rfc/rfc5424 | 200 | b2-linux-journal-dan-syslog |
| RFC 7208: Sender Policy Framework (SPF) for Authorizing Use of Domains in Email, Version 1 /… | https://www.rfc-editor.org/rfc/rfc7208 | 200 | c4-email-identitas-dan-akses |
| RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3 / RFC Editor | https://www.rfc-editor.org/rfc/rfc8446 | 200 | a2-perjalanan-permintaan |
| RFC 8601: Message Header Field for Indicating Message Authentication Status / RFC Editor | https://www.rfc-editor.org/rfc/rfc8601 | 200 | c4-email-identitas-dan-akses, labs/BT-C4/walkthrough |
| RFC 9110: HTTP Semantics / RFC Editor | https://www.rfc-editor.org/rfc/rfc9110 | 200 | a2-perjalanan-permintaan |

## SQLite

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Command Line Shell For SQLite | https://sqlite.org/cli.html | 200 | c2-siem-baseline-dan-dashboard, sqlite-dan-python |
| SQLite Download Page | https://sqlite.org/download.html | 200 | sqlite-dan-python |
| STRICT Tables | https://sqlite.org/stricttables.html | 200 | sqlite-dan-python |

## SigmaHQ

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Documentation - Sigma Detections / Sigma Detection Format | https://sigmahq.io/docs/ | 200 | d1-rekayasa-deteksi |
| Conditions / Sigma Detection Format | https://sigmahq.io/docs/basics/conditions.html | 200 | d1-rekayasa-deteksi, sigma-dan-sqlite |
| Rules / Sigma Detection Format | https://sigmahq.io/docs/basics/rules.html | 200 | d1-rekayasa-deteksi, d2-kualitas-deteksi, sigma-dan-sqlite |
| Backends / Sigma Detection Format | https://sigmahq.io/docs/digging-deeper/backends.html | 200 | sigma-dan-sqlite |
| Getting Started / Sigma Detection Format | https://sigmahq.io/docs/guide/getting-started.html | 200 | d1-rekayasa-deteksi, sigma-dan-sqlite |

## Sleuth Kit

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Autopsy User Documentation: Autopsy User's Guide | https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/ | 200 | autopsy-dan-manifest-bukti |
| Autopsy User Documentation: Quick Start Guide | https://sleuthkit.org/autopsy/docs/user-docs/4.22.1/quick_start_guide.html | 200 | autopsy-dan-manifest-bukti |

## Splunk

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| (judul tidak terbaca otomatis) | https://help.splunk.com/en/splunk-enterprise/administer/admin-manual/9.4/configure-splunk-licenses/about-splunk-free | 403 | sentinel-kql-dan-splunk-spl |

## W3C

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Trace Context | https://www.w3.org/TR/trace-context/ | 200 | b4-observabilitas-web-api-android |

## Wazuh

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Architecture - Getting started with Wazuh · Wazuh documentation | https://documentation.wazuh.com/current/getting-started/architecture.html | 200 | c2-siem-baseline-dan-dashboard |
| Quickstart · Wazuh documentation | https://documentation.wazuh.com/current/quickstart.html | 200 | wazuh |
| Release notes · Wazuh documentation | https://documentation.wazuh.com/current/release-notes/index.html | 200 | wazuh |
| File integrity monitoring - Capabilities · Wazuh documentation | https://documentation.wazuh.com/current/user-manual/capabilities/file-integrity/index.html | 200 | d4-sensor-endpoint-dan-integritas |
| Data analysis - User manual · Wazuh documentation | https://documentation.wazuh.com/current/user-manual/data-analysis/index.html | 200 | wazuh |
| (judul tidak terbaca otomatis) | https://packages.wazuh.com/production/5.x/installation-assistant/wazuh-install-5.0.0.sh | 200 | wazuh |

## Wireshark Foundation

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Wireshark User’s Guide | https://www.wireshark.org/docs/wsug_html_chunked/ | 200 | b3-jaringan-wireshark-dan-zeek, wireshark-dan-zeek |
| 7.6. Time Stamps | https://www.wireshark.org/docs/wsug_html_chunked/ChAdvTimestamps.html | 200 | b3-jaringan-wireshark-dan-zeek |
| 6.4. Building Display Filter Expressions | https://www.wireshark.org/docs/wsug_html_chunked/ChWorkBuildDisplayFilterSection.html | 200 | wireshark-dan-zeek |
| Wireshark • Go Deep / Download | https://www.wireshark.org/download.html | 200 | wireshark-dan-zeek |

## Zeek

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Zeek Documentation — Book of Zeek (9.0.2) | https://docs.zeek.org/en/current/ | 200 | b3-jaringan-wireshark-dan-zeek |
| conn.log — Book of Zeek (9.0.2) | https://docs.zeek.org/en/current/reference/logs/conn.html | 200 | b3-jaringan-wireshark-dan-zeek |
| dns.log — Book of Zeek (9.0.2) | https://docs.zeek.org/en/current/reference/logs/dns.html | 200 | b3-jaringan-wireshark-dan-zeek |
| Installing Zeek — Book of Zeek (9.1.0-dev.704) | https://docs.zeek.org/en/master/install.html | 200 | wireshark-dan-zeek |
| conn.log — Book of Zeek (9.1.0-dev.704) | https://docs.zeek.org/en/master/logs/conn.html | 200 | wireshark-dan-zeek |

## jq

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| Download jq | https://jqlang.org/download/ | 200 | journalctl-grep-dan-jq |
| jq 1.8 Manual | https://jqlang.org/manual/ | 200 | journalctl-grep-dan-jq |

## systemd

| Judul halaman | URL | HTTP | Dipakai di |
|---|---|---|---|
| journalctl | https://www.freedesktop.org/software/systemd/man/latest/journalctl.html | 200 | b2-linux-journal-dan-syslog, journalctl-grep-dan-jq |
| systemctl | https://www.freedesktop.org/software/systemd/man/latest/systemctl.html | 200 | a3-windows-dan-linux |
| systemd.journal-fields | https://www.freedesktop.org/software/systemd/man/latest/systemd.journal-fields.html | 200 | b2-linux-journal-dan-syslog, journalctl-grep-dan-jq |
